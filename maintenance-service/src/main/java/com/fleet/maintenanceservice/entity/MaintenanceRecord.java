package com.fleet.maintenanceservice.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Data
@Table(name = "maintenance_records")
public class MaintenanceRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long vehicleId;

    @Column(length = 50)
    private String type;             // Тип ТО/ремонта

    @Column(length = 500)
    private String description;      // Описание

    private LocalDate date;          // Дата проведения

    private Double mileageAtService; // Пробег при проведении

    private Double nextServiceMileage; // Следующее ТО (по пробегу)

    private LocalDate nextServiceDate; // Следующее ТО (по дате)

    @Column(length = 20)
    private String status;           // Статус (Completed/Planned)
}