package com.nexus.edge.task;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "task_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 150)
    private String taskName;

    @NotNull
    @Min(1)
    @Column(nullable = false)
    private Long instructionCount;  // in bits/instructions

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Long dataSizeBits;  // task payload size

    @NotNull
    @DecimalMin("0.0")
    @Column(nullable = false)
    private Double requiredLatencyMs;  // max acceptable latency

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TaskStatus status = TaskStatus.PENDING;

    @Column
    private UUID assignedNodeUuid;

    @Column
    private Double actualLatencyMs;

    @Column
    private Double computedOffloadScore;  // GWO fitness score

    @Column(length = 50)
    private String offloadDecision;  // LOCAL or OFFLOADED + reason

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime arrivalTimestamp;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @Column
    private LocalDateTime completedAt;

    public enum TaskStatus {
        PENDING, LOCAL, OFFLOADED, PROCESSING, COMPLETED, FAILED
    }
}
