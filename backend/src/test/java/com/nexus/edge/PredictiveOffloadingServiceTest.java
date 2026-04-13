package com.nexus.edge;

import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import com.nexus.edge.task.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PredictiveOffloadingServiceTest {

    @Mock
    private EdgeNodeRepository nodeRepository;

    @InjectMocks
    private PredictiveOffloadingService service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "latencyThresholdMs", 50.0);
        ReflectionTestUtils.setField(service, "cpuThresholdPercent", 75.0);
        ReflectionTestUtils.setField(service, "memoryThresholdMb", 512L);
        ReflectionTestUtils.setField(service, "gwoIterations", 10);
        ReflectionTestUtils.setField(service, "gwoPopulationSize", 5);
    }

    @Test
    void shouldDecideLocalWhenNoEligibleNodes() {
        when(nodeRepository.findEligibleNodes(anyDouble(), anyLong())).thenReturn(List.of());

        TaskRequest task = buildTask(1000L, 100L, 100.0);
        TaskDTOs.OffloadDecisionDTO decision = service.computeOffloadDecision(task);

        assertThat(decision.decision()).isEqualTo("LOCAL");
        assertThat(decision.reasoning()).contains("No eligible");
    }

    @Test
    void shouldOffloadWhenEligibleNodesExist() {
        EdgeNode node = buildNode("EdgeNode-Test", 30.0, 8000L);
        when(nodeRepository.findEligibleNodes(anyDouble(), anyLong())).thenReturn(List.of(node));

        TaskRequest task = buildTask(10_000_000L, 5_000L, 200.0);
        TaskDTOs.OffloadDecisionDTO decision = service.computeOffloadDecision(task);

        assertThat(decision.decision()).isEqualTo("OFFLOADED");
        assertThat(decision.selectedNodeUuid()).isEqualTo(node.getUuid());
    }

    @Test
    void shouldSelectLowerLatencyNode() {
        EdgeNode fastNode = buildNode("FastNode", 20.0, 16000L);
        fastNode.setLatencyMs(5.0);
        fastNode.setBandwidthMbps(2000.0);
        fastNode.setComputationalCapacityMips(20000L);

        EdgeNode slowNode = buildNode("SlowNode", 20.0, 16000L);
        slowNode.setLatencyMs(80.0);
        slowNode.setBandwidthMbps(100.0);
        slowNode.setComputationalCapacityMips(1000L);

        when(nodeRepository.findEligibleNodes(anyDouble(), anyLong())).thenReturn(List.of(fastNode, slowNode));

        TaskRequest task = buildTask(5_000_000L, 10_000L, 200.0);
        TaskDTOs.OffloadDecisionDTO decision = service.computeOffloadDecision(task);

        assertThat(decision.decision()).isEqualTo("OFFLOADED");
        assertThat(decision.predictedLatencyMs()).isLessThan(100.0);
    }

    private TaskRequest buildTask(long dataSizeBits, long instructionCount, double requiredLatencyMs) {
        TaskRequest task = new TaskRequest();
        task.setId(1L);
        task.setTaskName("TestTask");
        task.setDataSizeBits(dataSizeBits);
        task.setInstructionCount(instructionCount);
        task.setRequiredLatencyMs(requiredLatencyMs);
        task.setStatus(TaskRequest.TaskStatus.PENDING);
        return task;
    }

    private EdgeNode buildNode(String name, double cpuUsage, long availMemMb) {
        EdgeNode node = new EdgeNode();
        node.setUuid(UUID.randomUUID());
        node.setNodeName(name);
        node.setCpuCapacity(8);
        node.setCpuUsagePercent(cpuUsage);
        node.setTotalMemoryMb(16384L);
        node.setAvailableMemoryMb(availMemMb);
        node.setLatencyMs(15.0);
        node.setBandwidthMbps(1000.0);
        node.setCurrentQueueLength(2);
        node.setComputationalCapacityMips(8000L);
        node.setStatus(EdgeNode.NodeStatus.ONLINE);
        return node;
    }
}
