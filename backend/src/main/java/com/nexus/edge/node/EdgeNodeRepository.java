package com.nexus.edge.node;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EdgeNodeRepository extends JpaRepository<EdgeNode, UUID> {

    List<EdgeNode> findByStatus(EdgeNode.NodeStatus status);

    Optional<EdgeNode> findByNodeName(String nodeName);

    @Query("SELECT n FROM EdgeNode n WHERE n.status = 'ONLINE' AND n.cpuUsagePercent < :maxCpu AND n.availableMemoryMb > :minMemory ORDER BY n.latencyMs ASC")
    List<EdgeNode> findEligibleNodes(double maxCpu, long minMemory);

    @Query("SELECT n FROM EdgeNode n WHERE n.status = 'ONLINE' ORDER BY (n.cpuUsagePercent * 0.4 + (1 - n.availableMemoryMb / n.totalMemoryMb) * 0.3 + n.latencyMs * 0.3) ASC")
    List<EdgeNode> findOptimalNodes();

    boolean existsByNodeName(String nodeName);
}
