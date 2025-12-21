package com.fleet.locationservice.dto;

import lombok.Data;

@Data
public class VehicleDto {
    private Long id;
    private Double mileage;
    private String status;
}