package com.fleet.locationservice.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "rentals")
public class Rental {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long vehicleId;

    private LocalDateTime startTime;
    private LocalDateTime endTime;

    private Double startMileage;      // Пробег на момент начала
    private Double endMileage;        // Пробег на момент конца
    private Double distanceTraveled;  // Пройденное расстояние за аренду

    private String status;            // "ACTIVE", "COMPLETED"

    @Column(columnDefinition = "TEXT")
    private String waypointsJson;     // JSON маршрута
}