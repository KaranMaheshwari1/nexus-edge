package com.nexus.edge.node;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/nodes")
@RequiredArgsConstructor
public class EdgeNodeController {

    private final EdgeNodeService nodeService;

    @GetMapping
    public ResponseEntity<List<EdgeNodeDTOs.NodeStatusDTO>> getAllNodes() {
        return ResponseEntity.ok(nodeService.getAllNodes());
    }

    @GetMapping("/online")
    public ResponseEntity<List<EdgeNodeDTOs.NodeStatusDTO>> getOnlineNodes() {
        return ResponseEntity.ok(nodeService.getOnlineNodes());
    }

    @GetMapping("/{uuid}")
    public ResponseEntity<EdgeNodeDTOs.NodeStatusDTO> getNode(@PathVariable UUID uuid) {
        return ResponseEntity.ok(nodeService.getNodeById(uuid));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EdgeNodeDTOs.NodeStatusDTO> createNode(
            @Valid @RequestBody EdgeNodeDTOs.CreateNodeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(nodeService.createNode(request));
    }

    @PatchMapping("/{uuid}/metrics")
    public ResponseEntity<EdgeNodeDTOs.NodeStatusDTO> updateMetrics(
            @PathVariable UUID uuid,
            @Valid @RequestBody EdgeNodeDTOs.UpdateNodeMetricsRequest request) {
        return ResponseEntity.ok(nodeService.updateNodeMetrics(uuid, request));
    }

    @DeleteMapping("/{uuid}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteNode(@PathVariable UUID uuid) {
        nodeService.deleteNode(uuid);
        return ResponseEntity.noContent().build();
    }
}
