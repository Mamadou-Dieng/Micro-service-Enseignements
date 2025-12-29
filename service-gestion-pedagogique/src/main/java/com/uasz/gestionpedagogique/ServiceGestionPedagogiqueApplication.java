package com.uasz.gestionpedagogique;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
@org.springframework.cloud.openfeign.EnableFeignClients
public class ServiceGestionPedagogiqueApplication {
    public static void main(String[] args) {
        SpringApplication.run(ServiceGestionPedagogiqueApplication.class, args);
    }
}
