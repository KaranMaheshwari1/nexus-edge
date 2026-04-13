package com.nexus.edge;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexus.edge.auth.AppUser;
import com.nexus.edge.auth.AppUserRepository;
import com.nexus.edge.auth.AuthDTOs;
import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EdgeNodeIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired AppUserRepository userRepository;
    @Autowired EdgeNodeRepository nodeRepository;
    @Autowired PasswordEncoder passwordEncoder;

    private String accessToken;

    @BeforeEach
    void setUp() throws Exception {
        nodeRepository.deleteAll();
        userRepository.deleteAll();

        userRepository.save(AppUser.builder()
                .username("testadmin")
                .password(passwordEncoder.encode("pass123"))
                .email("test@nexus.io")
                .role(AppUser.Role.ADMIN)
                .build());

        var loginReq = new AuthDTOs.LoginRequest("testadmin", "pass123");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andReturn();

        var response = objectMapper.readTree(result.getResponse().getContentAsString());
        accessToken = response.get("accessToken").asText();
    }

    @Test
    void getNodes_returnsEmptyListWhenNoNodes() throws Exception {
        mockMvc.perform(get("/api/nodes")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void createNode_returnsCreatedNode() throws Exception {
        var createRequest = """
            {
              "nodeName": "TestNode-Alpha",
              "cpuCapacity": 8,
              "totalMemoryMb": 16384,
              "bandwidthMbps": 1000.0,
              "computationalCapacityMips": 8000,
              "region": "us-east-1",
              "ipAddress": "192.168.1.10"
            }
            """;

        mockMvc.perform(post("/api/nodes")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nodeName").value("TestNode-Alpha"))
                .andExpect(jsonPath("$.status").value("ONLINE"))
                .andExpect(jsonPath("$.cpuCapacity").value(8));
    }

    @Test
    void getNodes_returnsSeededNode() throws Exception {
        nodeRepository.save(EdgeNode.builder()
                .nodeName("SeedNode")
                .cpuCapacity(4)
                .cpuUsagePercent(40.0)
                .totalMemoryMb(8192L)
                .availableMemoryMb(6000L)
                .latencyMs(12.0)
                .bandwidthMbps(500.0)
                .currentQueueLength(2)
                .computationalCapacityMips(4000L)
                .status(EdgeNode.NodeStatus.ONLINE)
                .region("eu-west-1")
                .ipAddress("10.0.0.1")
                .build());

        mockMvc.perform(get("/api/nodes")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].nodeName").value("SeedNode"));
    }

    @Test
    void getNodes_withoutToken_returns401() throws Exception {
        mockMvc.perform(get("/api/nodes"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void offloadTask_returnsDecision() throws Exception {
        nodeRepository.save(EdgeNode.builder()
                .nodeName("OffloadTestNode")
                .cpuCapacity(16)
                .cpuUsagePercent(25.0)
                .totalMemoryMb(32768L)
                .availableMemoryMb(20000L)
                .latencyMs(8.0)
                .bandwidthMbps(2000.0)
                .currentQueueLength(1)
                .computationalCapacityMips(20000L)
                .status(EdgeNode.NodeStatus.ONLINE)
                .region("us-east-1")
                .ipAddress("10.0.0.5")
                .build());

        var taskRequest = """
            {
              "taskName": "integration-test-task",
              "instructionCount": 5000,
              "dataSizeBits": 2000000,
              "requiredLatencyMs": 100.0
            }
            """;

        mockMvc.perform(post("/api/tasks/offload")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(taskRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.taskName").value("integration-test-task"))
                .andExpect(jsonPath("$.decision").exists())
                .andExpect(jsonPath("$.predictedLatencyMs").isNumber());
    }
}
