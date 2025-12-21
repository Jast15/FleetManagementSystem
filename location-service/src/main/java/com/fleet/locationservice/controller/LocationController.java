package com.fleet.locationservice.controller;

import com.fleet.locationservice.entity.Rental;
import com.fleet.locationservice.service.LocationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/location")
@CrossOrigin(origins = "http://localhost:5173")
public class LocationController {

    @Autowired
    private LocationService locationService;

    // Начать аренду (Старт симуляции)
    @PostMapping("/rentals/start/{vehicleId}")
    public Rental startRental(@PathVariable Long vehicleId) {
        return locationService.startRental(vehicleId);
    }

    // Завершить аренду (Стоп симуляции)
    // Принимаем параметры через RequestParam для простоты
    @PostMapping("/rentals/finish/{rentalId}")
    public Rental finishRental(
            @PathVariable Long rentalId, 
            @RequestParam Double distance, 
            @RequestBody String waypointsJson) {
        return locationService.finishRental(rentalId, distance, waypointsJson);
    }

    // История аренд
    @GetMapping("/rentals/history/{vehicleId}")
    public List<Rental> getHistory(@PathVariable Long vehicleId) {
        return locationService.getRentalHistory(vehicleId);
    }
}