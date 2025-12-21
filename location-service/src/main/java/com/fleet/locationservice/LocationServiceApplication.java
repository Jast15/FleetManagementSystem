package com.fleet.locationservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestTemplate;

@SpringBootApplication
public class LocationServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(LocationServiceApplication.class, args);
    }

    // ДОБАВЛЕНО: Создание бина для связи между сервисами
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}