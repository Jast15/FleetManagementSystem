package com.fleet.fleetservice.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "vehicles")
public class Vehicle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String make;        // Марка (Toyota)
    private String model;       // Модель (Camry)
    private String licensePlate; // Госномер (A777AA77)
    
    @Column(unique = true)
    private String vin;         // VIN код (уникальный)
    
    private Integer year;       // Год выпуска
    private String color;       // Цвет
    private Double mileage;     // Пробег
    
    private String status;      // AVAILABLE (Свободна), RENTED (В аренде), MAINTENANCE (В ремонте)
    
    private Long currentEmployeeId; // Кто сейчас водит (ID из Auth Service), может быть null
}