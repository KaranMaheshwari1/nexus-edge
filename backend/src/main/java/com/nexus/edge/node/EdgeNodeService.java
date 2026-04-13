package com.nexus.edge.node;

import com.nexus.edge.common.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EdgeNodeService {

    private final EdgeNodeRepository nodeRepository;
    private final EdgeNodeMapper nodeMapper;

    @Transactional(readOnly = true)
    public List<EdgeNodeDTOs.NodeStatusDTO> getAllNodes() {
        return nodeMapper.toStatusDTOList(nodeRepository.findAll());
    }

    @Transactional(readOnly = true)
    public EdgeNodeDTOs.NodeStatusDTO getNodeById(UUID uuid) {
        return nodeRepository.findById(uuid)
                .map(nodeMapper::toStatusDTO)
                .orElseThrow(() -> new ResourceNotFoundException("EdgeNode not found: " + uuid));
    }

    @Transactional
    public EdgeNodeDTOs.NodeStatusDTO createNode(EdgeNodeDTOs.CreateNodeRequest request) {
        if (nodeRepository.existsByNodeName(request.nodeName())) {
            throw new IllegalArgumentException("Node name already exists: " + request.nodeName());
        }
        EdgeNode node = nodeMapper.fromCreateRequest(request);
        node = nodeRepository.save(node);
        log.info("Created EdgeNode: {}", node.getNodeName());
        return nodeMapper.toStatusDTO(node);
    }

    @Transactional
    public EdgeNodeDTOs.NodeStatusDTO updateNodeMetrics(UUID uuid, EdgeNodeDTOs.UpdateNodeMetricsRequest request) {
        EdgeNode node = nodeRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("EdgeNode not found: " + uuid));
        nodeMapper.updateNodeMetrics(node, request);
        node = nodeRepository.save(node);
        return nodeMapper.toStatusDTO(node);
    }

    @Transactional
    public void deleteNode(UUID uuid) {
        if (!nodeRepository.existsById(uuid)) {
            throw new ResourceNotFoundException("EdgeNode not found: " + uuid);
        }
        nodeRepository.deleteById(uuid);
        log.info("Deleted EdgeNode: {}", uuid);
    }

    @Transactional(readOnly = true)
    public List<EdgeNodeDTOs.NodeStatusDTO> getOnlineNodes() {
        return nodeMapper.toStatusDTOList(nodeRepository.findByStatus(EdgeNode.NodeStatus.ONLINE));
    }
}
