package com.nexus.edge.config;

import com.nexus.edge.auth.AppUser;
import com.nexus.edge.auth.AppUserRepository;
import com.nexus.edge.node.EdgeNode;
import com.nexus.edge.node.EdgeNodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final EdgeNodeRepository nodeRepository;
    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        seedUsers();
        seedEdgeNodes();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            userRepository.save(AppUser.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@nexus-edge.io")
                    .role(AppUser.Role.ADMIN)
                    .build());
            userRepository.save(AppUser.builder()
                    .username("operator")
                    .password(passwordEncoder.encode("operator123"))
                    .email("operator@nexus-edge.io")
                    .role(AppUser.Role.USER)
                    .build());
            log.info("Seeded default users: admin / operator");
        }
    }

    private void seedEdgeNodes() {
        if (nodeRepository.count() == 0) {
            nodeRepository.save(buildNode("EdgeNode-Alpha", 8, 16384L, 45.5, 1000.0, 12000L, 3, "us-east-1", "192.168.1.10"));
            nodeRepository.save(buildNode("EdgeNode-Beta",  4, 8192L,  62.1, 500.0,  6000L,  5, "us-west-2", "192.168.1.11"));
            nodeRepository.save(buildNode("EdgeNode-Gamma", 16, 32768L, 30.0, 2000.0, 24000L, 1, "eu-central-1","192.168.1.12"));
            nodeRepository.save(buildNode("EdgeNode-Delta", 8, 16384L, 78.4, 800.0, 10000L, 8, "ap-south-1", "192.168.1.13"));
            nodeRepository.save(buildNode("EdgeNode-Epsilon",4, 4096L, 91.2, 200.0,  3000L, 12, "us-east-1", "192.168.1.14",
                    EdgeNode.NodeStatus.DEGRADED));
            log.info("Seeded 5 sample EdgeNodes");
        }
    }

    private EdgeNode buildNode(String name, int cpu, long memMb, double cpuUsage,
                                double bandwidth, long capMips, int queue, String region, String ip) {
        return buildNode(name, cpu, memMb, cpuUsage, bandwidth, capMips, queue, region, ip, EdgeNode.NodeStatus.ONLINE);
    }

    private EdgeNode buildNode(String name, int cpu, long memMb, double cpuUsage,
                                double bandwidth, long capMips, int queue,
                                String region, String ip, EdgeNode.NodeStatus status) {
        return EdgeNode.builder()
                .nodeName(name)
                .cpuCapacity(cpu)
                .cpuUsagePercent(cpuUsage)
                .totalMemoryMb(memMb)
                .availableMemoryMb((long) (memMb * (1.0 - cpuUsage / 200.0)))
                .latencyMs(5.0 + Math.random() * 30.0)
                .bandwidthMbps(bandwidth)
                .currentQueueLength(queue)
                .computationalCapacityMips(capMips)
                .status(status)
                .region(region)
                .ipAddress(ip)
                .build();
    }
}
