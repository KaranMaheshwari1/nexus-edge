package com.nexus.edge.task;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Immutable Java Records for TaskRequest API layer.
 */
public class TaskDTOs {

    public record TaskRequestDTO(
            Long dataSizeBits,
            Long instructionCount,
            Double requiredLatencyMs,
            String taskName
    ) {}

    public record TaskResponseDTO(
            Long id,
            String taskName,
            Long instructionCount,
            Long dataSizeBits,
            Double requiredLatencyMs,
            TaskRequest.TaskStatus status,
            UUID assignedNodeUuid,
            Double actualLatencyMs,
            Double computedOffloadScore,
            String offloadDecision,
            LocalDateTime arrivalTimestamp,
            LocalDateTime completedAt
    ) {}

    public record OffloadDecisionDTO(
            Long taskId,
            String taskName,
            String decision,
            UUID selectedNodeUuid,
            String selectedNodeName,
            Double predictedLatencyMs,
            Double fitnessScore,
            String reasoning
    ) {}

    public record TaskStatisticsDTO(
            long totalTasks,
            long localTasks,
            long offloadedTasks,
            long completedTasks,
            long failedTasks,
            double avgLatencyMs,
            double offloadRatio
    ) {}
}
