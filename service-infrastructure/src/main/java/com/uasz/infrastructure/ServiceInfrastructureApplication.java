package com.uasz.infrastructure;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
@org.springframework.cloud.openfeign.EnableFeignClients
public class ServiceInfrastructureApplication {
    public static void main(String[] args) {
        SpringApplication.run(ServiceInfrastructureApplication.class, args);
    }
}
