package com.nexus.edge.websocket;

import com.nexus.edge.node.EdgeNodeDTOs;
import com.nexus.edge.node.EdgeNodeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

/**
 * STOMP message controller for client-initiated WebSocket messages.
 * Clients can send messages to /app/... and receive responses on /topic/...
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class WebSocketController {

    private final EdgeNodeService nodeService;
    private final MetricsBroadcaster broadcaster;

    /**
     * Client sends: /app/refresh-nodes
     * Response sent to: /topic/metrics
     */
    @MessageMapping("/refresh-nodes")
    @SendTo("/topic/metrics")
    public MetricsBroadcaster.MetricsBroadcast handleRefreshNodes(Principal principal) {
        log.debug("[WS] Manual refresh requested by: {}", principal != null ? principal.getName() : "anonymous");
        List<MetricsBroadcaster.NodeMetricsMessage> metrics = nodeService.getAllNodes()
                .stream()
                .map(node -> new MetricsBroadcaster.NodeMetricsMessage(
                        node.uuid(),
                        node.nodeName(),
                        node.cpuUsagePercent(),
                        node.availableMemoryMb(),
                        node.totalMemoryMb(),
                        node.latencyMs(),
                        node.currentQueueLength(),
                        node.status().name(),
                        node.region()
                ))
                .toList();
        return new MetricsBroadcaster.MetricsBroadcast(metrics, Instant.now().toEpochMilli());
    }
}
