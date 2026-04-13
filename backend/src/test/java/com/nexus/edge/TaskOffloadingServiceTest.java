package com.nexus.edge;

import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import com.nexus.edge.task.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskOffloadingServiceTest {

    @Mock TaskRequestRepository taskRepository;
    @Mock EdgeNodeRepository nodeRepository;
    @Mock PredictiveOffloadingService offloadingService;
    @Mock TaskMapper taskMapper;

    @InjectMocks TaskOffloadingService service;

    private TaskDTOs.TaskRequestDTO dto;
    private TaskRequest savedTask;
    private TaskDTOs.OffloadDecisionDTO offloadDecision;
    private UUID nodeUuid;

    @BeforeEach
    void setUp() {
        nodeUuid = UUID.randomUUID();

        dto = new TaskDTOs.TaskRequestDTO(2_000_000L, 5000L, 100.0, "test-task");

        savedTask = new TaskRequest();
        savedTask.setId(42L);
        savedTask.setTaskName("test-task");
        savedTask.setDataSizeBits(2_000_000L);
        savedTask.setInstructionCount(5000L);
        savedTask.setRequiredLatencyMs(100.0);
        savedTask.setStatus(TaskRequest.TaskStatus.PENDING);

        offloadDecision = new TaskDTOs.OffloadDecisionDTO(
                42L, "test-task", "OFFLOADED",
                nodeUuid, "EdgeNode-Alpha",
                18.5, 0.00345, "GWO selected optimal node"
        );
    }

    @Test
    void offloadTask_savesAndReturnsDecision() {
        when(taskMapper.fromRequestDTO(dto)).thenReturn(savedTask);
        when(taskRepository.save(any())).thenReturn(savedTask);
        when(offloadingService.computeOffloadDecision(savedTask)).thenReturn(offloadDecision);
        when(nodeRepository.findById(nodeUuid)).thenReturn(Optional.empty());

        TaskDTOs.OffloadDecisionDTO result = service.offloadTask(dto);

        assertThat(result).isNotNull();
        assertThat(result.decision()).isEqualTo("OFFLOADED");
        assertThat(result.selectedNodeName()).isEqualTo("EdgeNode-Alpha");
        assertThat(result.predictedLatencyMs()).isEqualTo(18.5);
        verify(taskRepository, atLeast(2)).save(any(TaskRequest.class));
    }

    @Test
    void offloadTask_localDecision_setsLocalStatus() {
        TaskDTOs.OffloadDecisionDTO localDecision = new TaskDTOs.OffloadDecisionDTO(
                42L, "test-task", "LOCAL",
                null, "Local Processor", 5.0, 0.0, "Local latency within threshold"
        );

        when(taskMapper.fromRequestDTO(dto)).thenReturn(savedTask);
        when(taskRepository.save(any())).thenReturn(savedTask);
        when(offloadingService.computeOffloadDecision(savedTask)).thenReturn(localDecision);

        TaskDTOs.OffloadDecisionDTO result = service.offloadTask(dto);

        assertThat(result.decision()).isEqualTo("LOCAL");
        assertThat(result.selectedNodeUuid()).isNull();
        verify(nodeRepository, never()).findById(any());
    }

    @Test
    void getStatistics_returnsAggregatedData() {
        when(taskRepository.count()).thenReturn(100L);
        when(taskRepository.countByStatus(TaskRequest.TaskStatus.LOCAL)).thenReturn(40L);
        when(taskRepository.countByStatus(TaskRequest.TaskStatus.OFFLOADED)).thenReturn(55L);
        when(taskRepository.countByStatus(TaskRequest.TaskStatus.COMPLETED)).thenReturn(90L);
        when(taskRepository.countByStatus(TaskRequest.TaskStatus.FAILED)).thenReturn(5L);
        when(taskRepository.findAverageLatency()).thenReturn(22.4);

        TaskDTOs.TaskStatisticsDTO stats = service.getStatistics();

        assertThat(stats.totalTasks()).isEqualTo(100L);
        assertThat(stats.offloadedTasks()).isEqualTo(55L);
        assertThat(stats.offloadRatio()).isEqualTo(0.55);
        assertThat(stats.avgLatencyMs()).isEqualTo(22.4);
    }
}
