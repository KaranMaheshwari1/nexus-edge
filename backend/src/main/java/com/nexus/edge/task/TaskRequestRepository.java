package com.nexus.edge.task;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TaskRequestRepository extends JpaRepository<TaskRequest, Long> {

    Page<TaskRequest> findByStatus(TaskRequest.TaskStatus status, Pageable pageable);

    List<TaskRequest> findByAssignedNodeUuid(UUID nodeUuid);

    @Query("SELECT COUNT(t) FROM TaskRequest t WHERE t.status = :status")
    long countByStatus(TaskRequest.TaskStatus status);

    @Query("SELECT AVG(t.actualLatencyMs) FROM TaskRequest t WHERE t.actualLatencyMs IS NOT NULL")
    Double findAverageLatency();

    @Query("SELECT t FROM TaskRequest t ORDER BY t.arrivalTimestamp DESC")
    List<TaskRequest> findLatestTasks(Pageable pageable);
}
