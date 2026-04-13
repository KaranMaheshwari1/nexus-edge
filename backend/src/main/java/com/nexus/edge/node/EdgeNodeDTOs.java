package com.nexus.edge.node;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Immutable Record DTOs for EdgeNode API layer.
 * Using Java 21 Records for clean, type-safe DTOs (zero boilerplate).
 */
public class EdgeNodeDTOs {

    public record NodeStatusDTO(
            UUID uuid,
            String nodeName,
            Integer cpuCapacity,
            Double cpuUsagePercent,
            Long totalMemoryMb,
            Long availableMemoryMb,
            Double latencyMs,
            Double bandwidthMbps,
            Integer currentQueueLength,
            Long computationalCapacityMips,
            EdgeNode.NodeStatus status,
            String region,
            String ipAddress,
            LocalDateTime updatedAt
    ) {}

    public record CreateNodeRequest(
            String nodeName,
            Integer cpuCapacity,
            Long totalMemoryMb,
            Double bandwidthMbps,
            Long computationalCapacityMips,
            String region,
            String ipAddress
    ) {}

    public record UpdateNodeMetricsRequest(
            Double cpuUsagePercent,
            Long availableMemoryMb,
            Double latencyMs,
            Integer currentQueueLength,
            EdgeNode.NodeStatus status
    ) {}

    public record NodeSummaryDTO(
            UUID uuid,
            String nodeName,
            EdgeNode.NodeStatus status,
            Double cpuUsagePercent,
            Double latencyMs
    ) {}
}
