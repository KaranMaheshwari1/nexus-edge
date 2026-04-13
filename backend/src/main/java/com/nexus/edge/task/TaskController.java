package com.nexus.edge.task;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskOffloadingService taskService;

    @PostMapping("/offload")
    public ResponseEntity<TaskDTOs.OffloadDecisionDTO> offloadTask(
            @Valid @RequestBody TaskDTOs.TaskRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(taskService.offloadTask(request));
    }

    @GetMapping("/latest")
    public ResponseEntity<List<TaskDTOs.TaskResponseDTO>> getLatestTasks(
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(taskService.getLatestTasks(Math.min(limit, 100)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskDTOs.TaskResponseDTO> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @GetMapping("/statistics")
    public ResponseEntity<TaskDTOs.TaskStatisticsDTO> getStatistics() {
        return ResponseEntity.ok(taskService.getStatistics());
    }
}
