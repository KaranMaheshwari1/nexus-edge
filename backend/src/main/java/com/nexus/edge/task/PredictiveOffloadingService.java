package com.nexus.edge.task;

import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Random;

/**
 * Predictive Offloading Service using Grey Wolf Optimization (GWO) algorithm.
 *
 * The offloading decision is based on minimizing the total response delay:
 *   T_response(n) = D_data / B_upload + Q_n + I_task / C_n
 *
 * Where:
 *   D_data      = Task data size in bits
 *   B_upload    = Upload bandwidth (Mbps)
 *   Q_n         = Queue delay on edge server n
 *   I_task      = Instruction count of the task
 *   C_n         = Computational capacity of edge server n (MIPS)
 *
 * GWO mimics the hunting behaviour of grey wolves with alpha, beta, delta wolves
 * to find the globally optimal node assignment.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PredictiveOffloadingService {

    private final EdgeNodeRepository nodeRepository;

    @Value("${nexus.edge.offloading.latency-threshold-ms:50}")
    private double latencyThresholdMs;

    @Value("${nexus.edge.offloading.cpu-threshold-percent:75.0}")
    private double cpuThresholdPercent;

    @Value("${nexus.edge.offloading.memory-threshold-mb:512}")
    private long memoryThresholdMb;

    @Value("${nexus.edge.offloading.gwo-iterations:30}")
    private int gwoIterations;

    @Value("${nexus.edge.offloading.gwo-population-size:10}")
    private int gwoPopulationSize;

    private final Random random = new Random();

    /**
     * Main offloading decision: determines optimal node or local execution via GWO.
     */
    public TaskDTOs.OffloadDecisionDTO computeOffloadDecision(TaskRequest task) {
        List<EdgeNode> eligibleNodes = nodeRepository.findEligibleNodes(
                cpuThresholdPercent, memoryThresholdMb
        );

        if (eligibleNodes.isEmpty()) {
            log.warn("No eligible edge nodes available; defaulting to LOCAL execution for task={}", task.getTaskName());
            return buildLocalDecision(task, "No eligible edge nodes available");
        }

        // Check if local processing is viable (low latency requirement and small task)
        double localEstimatedLatency = estimateLocalLatency(task);
        if (localEstimatedLatency <= latencyThresholdMs && task.getDataSizeBits() < 1_000_000L) {
            log.debug("Task {} will be processed locally (latency={}ms)", task.getTaskName(), localEstimatedLatency);
            return buildLocalDecision(task, "Local latency within threshold");
        }

        // Run GWO to find optimal node
        GWOResult gwoResult = runGreyWolfOptimization(task, eligibleNodes);
        EdgeNode bestNode = gwoResult.bestNode();
        double predictedLatency = gwoResult.fitness();

        log.info("GWO selected node={} for task={} with predicted latency={}ms, fitness={}",
                bestNode.getNodeName(), task.getTaskName(), predictedLatency, gwoResult.fitnessScore());

        return new TaskDTOs.OffloadDecisionDTO(
                task.getId(),
                task.getTaskName(),
                "OFFLOADED",
                bestNode.getUuid(),
                bestNode.getNodeName(),
                predictedLatency,
                gwoResult.fitnessScore(),
                "GWO selected optimal node based on latency/cpu/memory tradeoff"
        );
    }

    /**
     * GWO Core Algorithm.
     * Population = candidate node assignments. Fitness = response delay (lower is better).
     */
    private GWOResult runGreyWolfOptimization(TaskRequest task, List<EdgeNode> candidates) {
        int nodeCount = candidates.size();

        // Initialize wolf positions (each wolf = a candidate node index)
        List<Wolf> population = new ArrayList<>();
        for (int i = 0; i < gwoPopulationSize; i++) {
            int nodeIdx = random.nextInt(nodeCount);
            double fitness = computeResponseDelay(task, candidates.get(nodeIdx));
            population.add(new Wolf(nodeIdx, fitness));
        }

        // Sort and pick alpha (best), beta, delta wolves
        population.sort(Comparator.comparingDouble(Wolf::fitness));

        for (int iteration = 0; iteration < gwoIterations; iteration++) {
            double a = 2.0 - (2.0 * iteration / gwoIterations); // Linearly decreasing from 2 to 0

            Wolf alpha = population.get(0);
            Wolf beta = population.size() > 1 ? population.get(1) : alpha;
            Wolf delta = population.size() > 2 ? population.get(2) : beta;

            List<Wolf> newPopulation = new ArrayList<>();
            for (Wolf wolf : population) {
                // GWO position update equations
                double r1 = random.nextDouble(), r2 = random.nextDouble();
                double A1 = 2 * a * r1 - a, C1 = 2 * r2;

                r1 = random.nextDouble(); r2 = random.nextDouble();
                double A2 = 2 * a * r1 - a, C2 = 2 * r2;

                r1 = random.nextDouble(); r2 = random.nextDouble();
                double A3 = 2 * a * r1 - a, C3 = 2 * r2;

                double D_alpha = Math.abs(C1 * alpha.position() - wolf.position());
                double D_beta  = Math.abs(C2 * beta.position()  - wolf.position());
                double D_delta = Math.abs(C3 * delta.position() - wolf.position());

                double X1 = alpha.position() - A1 * D_alpha;
                double X2 = beta.position()  - A2 * D_beta;
                double X3 = delta.position() - A3 * D_delta;

                double newPosition = (X1 + X2 + X3) / 3.0;
                int newNodeIdx = Math.abs((int) Math.round(newPosition)) % nodeCount;

                double newFitness = computeResponseDelay(task, candidates.get(newNodeIdx));
                newPopulation.add(new Wolf(newNodeIdx, newFitness));
            }

            newPopulation.sort(Comparator.comparingDouble(Wolf::fitness));
            population = newPopulation;
        }

        Wolf bestWolf = population.get(0);
        EdgeNode bestNode = candidates.get(bestWolf.position() % nodeCount);
        double latency = computeResponseDelay(task, bestNode);

        return new GWOResult(bestNode, latency, bestWolf.fitness());
    }

    /**
     * Core mathematical model for response delay:
     *   T = D/B + Q + I/C
     */
    private double computeResponseDelay(TaskRequest task, EdgeNode node) {
        double uploadTime = (double) task.getDataSizeBits() / (node.getBandwidthMbps() * 1_000_000.0) * 1000; // ms
        double queueDelay = node.getCurrentQueueLength() * 2.5; // avg 2.5ms per queued task
        double computeTime = (double) task.getInstructionCount() / node.getComputationalCapacityMips(); // ms

        return uploadTime + queueDelay + computeTime + node.getLatencyMs();
    }

    private double estimateLocalLatency(TaskRequest task) {
        // Simplified local estimate: assume 1000 MIPS local CPU
        double computeTime = (double) task.getInstructionCount() / 1000.0;
        return computeTime + 5.0; // +5ms OS overhead
    }

    private TaskDTOs.OffloadDecisionDTO buildLocalDecision(TaskRequest task, String reason) {
        return new TaskDTOs.OffloadDecisionDTO(
                task.getId(),
                task.getTaskName(),
                "LOCAL",
                null,
                "Local Processor",
                estimateLocalLatency(task),
                0.0,
                reason
        );
    }

    // --- Internal Records ---

    private record Wolf(int position, double fitness) {}

    private record GWOResult(EdgeNode bestNode, double fitness, double fitnessScore) {}
}
