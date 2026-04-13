package com.nexus.edge.node;

import org.mapstruct.*;

import java.util.List;

@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.IGNORE,
    nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface EdgeNodeMapper {

    EdgeNodeDTOs.NodeStatusDTO toStatusDTO(EdgeNode node);

    List<EdgeNodeDTOs.NodeStatusDTO> toStatusDTOList(List<EdgeNode> nodes);

    EdgeNodeDTOs.NodeSummaryDTO toSummaryDTO(EdgeNode node);

    @Mapping(target = "uuid", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "cpuUsagePercent", constant = "0.0")
    @Mapping(target = "availableMemoryMb", source = "totalMemoryMb")
    @Mapping(target = "latencyMs", constant = "0.0")
    @Mapping(target = "currentQueueLength", constant = "0")
    @Mapping(target = "status", constant = "ONLINE")
    EdgeNode fromCreateRequest(EdgeNodeDTOs.CreateNodeRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateNodeMetrics(@MappingTarget EdgeNode node, EdgeNodeDTOs.UpdateNodeMetricsRequest request);
}
