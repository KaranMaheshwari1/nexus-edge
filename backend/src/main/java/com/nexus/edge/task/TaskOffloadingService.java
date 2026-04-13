package com.nexus.edge.task;

import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskOffloadingService {

    private final TaskRequestRepository taskRepository;
    private final EdgeNodeRepository nodeRepository;
    private final PredictiveOffloadingService offloadingService;
    private final TaskMapper taskMapper;

    @Transactional
    public TaskDTOs.OffloadDecisionDTO offloadTask(TaskDTOs.TaskRequestDTO dto) {
        TaskRequest task = taskMapper.fromRequestDTO(dto);
        task = taskRepository.save(task);

        TaskDTOs.OffloadDecisionDTO decision = offloadingService.computeOffloadDecision(task);

        // Apply the decision
        if ("OFFLOADED".equals(decision.decision())) {
            task.setStatus(TaskRequest.TaskStatus.OFFLOADED);
            task.setAssignedNodeUuid(decision.selectedNodeUuid());

            // Update node queue length
            nodeRepository.findById(decision.selectedNodeUuid()).ifPresent(node -> {
                node.setCurrentQueueLength(node.getCurrentQueueLength() + 1);
                nodeRepository.save(node);
            });
        } else {
            task.setStatus(TaskRequest.TaskStatus.LOCAL);
        }

        task.setComputedOffloadScore(decision.fitnessScore());
        task.setOffloadDecision(decision.decision() + ": " + decision.reasoning());
        task.setActualLatencyMs(decision.predictedLatencyMs());
        task.setStatus(TaskRequest.TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());

        taskRepository.save(task);

        log.info("Task [{}] processed with decision: {}, node: {}, latency: {}ms",
                task.getTaskName(), decision.decision(), decision.selectedNodeName(), decision.predictedLatencyMs());

        return decision;
    }

    @Transactional(readOnly = true)
    public List<TaskDTOs.TaskResponseDTO> getLatestTasks(int limit) {
        return taskMapper.toResponseDTOList(
                taskRepository.findLatestTasks(PageRequest.of(0, limit))
        );
    }

    @Transactional(readOnly = true)
    public TaskDTOs.TaskStatisticsDTO getStatistics() {
        long total = taskRepository.count();
        long local = taskRepository.countByStatus(TaskRequest.TaskStatus.LOCAL);
        long offloaded = taskRepository.countByStatus(TaskRequest.TaskStatus.OFFLOADED);
        long completed = taskRepository.countByStatus(TaskRequest.TaskStatus.COMPLETED);
        long failed = taskRepository.countByStatus(TaskRequest.TaskStatus.FAILED);
        Double avgLatency = taskRepository.findAverageLatency();

        return new TaskDTOs.TaskStatisticsDTO(
                total, local, offloaded, completed, failed,
                avgLatency != null ? avgLatency : 0.0,
                total > 0 ? (double) offloaded / total : 0.0
        );
    }

    @Transactional(readOnly = true)
    public TaskDTOs.TaskResponseDTO getTaskById(Long id) {
        return taskRepository.findById(id)
                .map(taskMapper::toResponseDTO)
                .orElseThrow(() -> new com.nexus.edge.common.ResourceNotFoundException("Task not found: " + id));
    }
}
