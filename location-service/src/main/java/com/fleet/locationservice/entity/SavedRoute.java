package com.fleet.locationservice.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "saved_routes")
public class SavedRoute {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long vehicleId;
    
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    
    private Double totalDistanceKm;

    @Column(columnDefinition = "TEXT")
    private String waypointsJson; // Храним массив координат [[lat,lng], [lat,lng]] как строку JSON
}