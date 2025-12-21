package com.fleet.fleetservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestTemplate;

@SpringBootApplication
public class FleetServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(FleetServiceApplication.class, args);
    }

    // Bean для межсервисных запросов
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}