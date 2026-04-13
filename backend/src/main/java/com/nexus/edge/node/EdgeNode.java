package com.nexus.edge.node;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "edge_nodes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EdgeNode {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private UUID uuid;

    @NotBlank
    @Column(nullable = false, unique = true, length = 100)
    private String nodeName;

    @NotNull
    @Min(1)
    @Column(nullable = false)
    private Integer cpuCapacity;  // CPU cores

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Double cpuUsagePercent;

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Long totalMemoryMb;

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Long availableMemoryMb;

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Double latencyMs;  // Current observed latency

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Double bandwidthMbps;  // Upload bandwidth

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Integer currentQueueLength;

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Long computationalCapacityMips;  // Million instructions per second

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private NodeStatus status = NodeStatus.ONLINE;

    @Column(length = 50)
    private String region;

    @Column(length = 200)
    private String ipAddress;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum NodeStatus {
        ONLINE, OFFLINE, DEGRADED, MAINTENANCE
    }
}
