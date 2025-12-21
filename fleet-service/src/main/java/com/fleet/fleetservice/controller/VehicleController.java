package com.fleet.fleetservice.controller;

import com.fleet.fleetservice.entity.Vehicle;
import com.fleet.fleetservice.service.VehicleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vehicles")
@CrossOrigin(origins = "http://localhost:5173")
public class VehicleController {

    @Autowired
    private VehicleService service;

    @GetMapping
    public List<Vehicle> getAll() {
        return service.getAllVehicles();
    }
    
    @GetMapping("/{id}")
    public Vehicle getById(@PathVariable Long id) {
        return service.getVehicleById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Vehicle create(@RequestBody Vehicle vehicle) {
        return service.saveVehicle(vehicle);
    }

    @PostMapping("/{id}/mileage")
    public Vehicle updateMileage(@PathVariable Long id, @RequestParam Double mileage) {
        return service.updateMileage(id, mileage);
    }

    @PostMapping("/{id}/add-final-mileage")
    public Vehicle addFinalMileage(@PathVariable Long id, @RequestParam Double distance) {
        return service.addFinalMileage(id, distance);
    }

    // НОВЫЙ ENDPOINT: Смена статуса
    @PutMapping("/{id}/status")
    public Vehicle updateStatus(@PathVariable Long id, @RequestParam String status) {
        return service.updateStatus(id, status);
    }
    
    @PutMapping("/{id}")
    public Vehicle update(@PathVariable Long id, @RequestBody Vehicle vehicle) {
        vehicle.setId(id);
        return service.saveVehicle(vehicle);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deleteVehicle(id);
    }
}