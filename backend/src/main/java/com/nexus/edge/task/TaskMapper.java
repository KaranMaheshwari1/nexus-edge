package com.nexus.edge.task;

import org.mapstruct.*;

import java.util.List;

@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface TaskMapper {

    TaskDTOs.TaskResponseDTO toResponseDTO(TaskRequest task);

    List<TaskDTOs.TaskResponseDTO> toResponseDTOList(List<TaskRequest> tasks);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", constant = "PENDING")
    @Mapping(target = "assignedNodeUuid", ignore = true)
    @Mapping(target = "actualLatencyMs", ignore = true)
    @Mapping(target = "computedOffloadScore", ignore = true)
    @Mapping(target = "offloadDecision", ignore = true)
    @Mapping(target = "arrivalTimestamp", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "completedAt", ignore = true)
    TaskRequest fromRequestDTO(TaskDTOs.TaskRequestDTO dto);
}
