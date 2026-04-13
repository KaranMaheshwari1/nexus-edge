package com.nexus.edge.websocket;

import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import com.nexus.edge.task.TaskDTOs;
import com.nexus.edge.task.TaskOffloadingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class MetricsBroadcaster {

    private final SimpMessagingTemplate messagingTemplate;
    private final EdgeNodeRepository nodeRepository;
    private final TaskOffloadingService taskService;

    private final Random random = new Random();

    /**
     * Broadcast live node metrics to all connected WebSocket clients every second.
     */
    @Scheduled(fixedDelayString = "${nexus.edge.websocket.broadcast-interval-ms:1000}")
    public void broadcastMetrics() {
        try {
            List<NodeMetricsMessage> metrics = nodeRepository.findAll().stream()
                    .map(this::simulateLiveMetrics)
                    .toList();

            messagingTemplate.convertAndSend("/topic/metrics",
                    new MetricsBroadcast(metrics, Instant.now().toEpochMilli()));

            // Also broadcast task stats
            TaskDTOs.TaskStatisticsDTO stats = taskService.getStatistics();
            messagingTemplate.convertAndSend("/topic/statistics", stats);

        } catch (Exception e) {
            log.warn("Error broadcasting metrics: {}", e.getMessage());
        }
    }

    /**
     * Simulate slight metric fluctuations for demo/dev environments.
     * In production, these values come directly from real node agents.
     */
    private NodeMetricsMessage simulateLiveMetrics(EdgeNode node) {
        double cpuFluctuation = (random.nextDouble() - 0.5) * 5.0;
        double newCpu = Math.max(0, Math.min(100, node.getCpuUsagePercent() + cpuFluctuation));
        node.setCpuUsagePercent(newCpu);
        nodeRepository.save(node);

        return new NodeMetricsMessage(
                node.getUuid(),
                node.getNodeName(),
                newCpu,
                node.getAvailableMemoryMb(),
                node.getTotalMemoryMb(),
                node.getLatencyMs() + (random.nextDouble() - 0.5) * 2.0,
                node.getCurrentQueueLength(),
                node.getStatus().name(),
                node.getRegion()
        );
    }

    public record NodeMetricsMessage(
            UUID uuid,
            String nodeName,
            double cpuUsagePercent,
            long availableMemoryMb,
            long totalMemoryMb,
            double latencyMs,
            int queueLength,
            String status,
            String region
    ) {}

    public record MetricsBroadcast(
            List<NodeMetricsMessage> nodes,
            long timestamp
    ) {}
}
