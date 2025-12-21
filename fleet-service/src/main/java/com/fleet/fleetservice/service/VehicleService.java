package com.fleet.fleetservice.service;

import com.fleet.fleetservice.entity.Vehicle;
import com.fleet.fleetservice.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Service
public class VehicleService {

    @Autowired
    private VehicleRepository repository;
    
    @Autowired
    private RestTemplate restTemplate;

    public List<Vehicle> getAllVehicles() {
        return repository.findAll();
    }

    public Vehicle saveVehicle(Vehicle vehicle) {
        if (vehicle.getStatus() == null) {
            vehicle.setStatus("AVAILABLE");
        }
        return repository.save(vehicle);
    }
    
    public Vehicle getVehicleById(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Vehicle not found"));
    }

    // Обновление статуса (вызывается из Location Service)
    public Vehicle updateStatus(Long id, String newStatus) {
        Vehicle vehicle = getVehicleById(id);
        vehicle.setStatus(newStatus);
        return repository.save(vehicle);
    }

    // Полное обновление пробега (сеттер)
    public Vehicle updateMileage(Long id, Double newMileage) {
        Vehicle vehicle = getVehicleById(id);
        vehicle.setMileage(newMileage);
        Vehicle savedVehicle = repository.save(vehicle);

        // Синхронизация с Maintenance Service
        try {
            Long roundedMileage = Math.round(newMileage);
            String url = "http://maintenance-service:8084/maintenance/log-mileage?vehicleId=" + id + "&mileage=" + roundedMileage;
            restTemplate.postForEntity(url, null, String.class);
        } catch (Exception e) {
            System.err.println("Ошибка синхронизации пробега с Maintenance Service: " + e.getMessage());
        }

        return savedVehicle;
    }

    // Добавление финального пробега (вызывается из Location Service)
    public Vehicle addFinalMileage(Long id, Double finalDistanceKm) {
        Vehicle vehicle = getVehicleById(id);
        Double current = vehicle.getMileage();
        if (current == null) current = 0.0;
        
        Long distanceToAddRounded = Math.round(finalDistanceKm);
        Double newTotalMileage = current + distanceToAddRounded.doubleValue();
        
        return updateMileage(id, newTotalMileage);
    }

    public void deleteVehicle(Long id) {
        repository.deleteById(id);
    }
}