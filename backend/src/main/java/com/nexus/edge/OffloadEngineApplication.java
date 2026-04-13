package com.nexus.edge;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class OffloadEngineApplication {

    public static void main(String[] args) {
        SpringApplication.run(OffloadEngineApplication.class, args);
    }
}
