package com.fleet.locationservice.service;

import com.fleet.locationservice.dto.VehicleDto;
import com.fleet.locationservice.entity.Rental;
import com.fleet.locationservice.repository.RentalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LocationService {

    @Autowired
    private RentalRepository rentalRepository;

    @Autowired
    private RestTemplate restTemplate; // Убедитесь, что Bean создан в Main классе или Config

    private final String FLEET_SERVICE_URL = "http://fleet-service:8082/vehicles"; 
    // Если запускаете без Docker локально, используйте "http://localhost:8082/vehicles"

    /**
     * 1. НАЧАЛО АРЕНДЫ
     */
    public Rental startRental(Long vehicleId) {
        // А. Получаем текущие данные машины из Fleet Service
        VehicleDto vehicle = restTemplate.getForObject(FLEET_SERVICE_URL + "/" + vehicleId, VehicleDto.class);
        
        if (vehicle == null) throw new RuntimeException("Vehicle not found");
        if (!"AVAILABLE".equals(vehicle.getStatus())) throw new RuntimeException("Vehicle is not available");

        // Б. Создаем запись аренды
        Rental rental = new Rental();
        rental.setVehicleId(vehicleId);
        rental.setStartTime(LocalDateTime.now());
        rental.setStartMileage(vehicle.getMileage());
        rental.setStatus("ACTIVE");
        
        Rental savedRental = rentalRepository.save(rental);

        // В. Обновляем статус машины во Fleet Service на RENTED
        restTemplate.put(FLEET_SERVICE_URL + "/" + vehicleId + "/status?status=RENTED", null);

        return savedRental;
    }

    /**
     * 2. ЗАВЕРШЕНИЕ АРЕНДЫ
     */
    public Rental finishRental(Long rentalId, Double distanceTraveled, String waypointsJson) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new RuntimeException("Rental not found"));

        if (!"ACTIVE".equals(rental.getStatus())) {
            throw new RuntimeException("Rental is already completed");
        }

        // А. Обновляем данные аренды
        rental.setEndTime(LocalDateTime.now());
        rental.setDistanceTraveled(distanceTraveled);
        rental.setWaypointsJson(waypointsJson);
        
        // Расчет конечного пробега (Начальный + Пройденный)
        double endMileage = rental.getStartMileage() + distanceTraveled;
        rental.setEndMileage(endMileage);
        rental.setStatus("COMPLETED");

        Rental savedRental = rentalRepository.save(rental);

        // Б. Отправляем финальный пробег во Fleet Service (он там округлится и сохранится)
        // Используем endpoint add-final-mileage
        restTemplate.postForLocation(FLEET_SERVICE_URL + "/" + rental.getVehicleId() + "/add-final-mileage?distance=" + distanceTraveled, null);

        // В. Освобождаем машину (статус AVAILABLE)
        restTemplate.put(FLEET_SERVICE_URL + "/" + rental.getVehicleId() + "/status?status=AVAILABLE", null);

        return savedRental;
    }

    public List<Rental> getRentalHistory(Long vehicleId) {
        return rentalRepository.findByVehicleIdOrderByIdDesc(vehicleId);
    }
}