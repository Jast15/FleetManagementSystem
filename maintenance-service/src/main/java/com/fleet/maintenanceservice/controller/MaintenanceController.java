package com.fleet.maintenanceservice.controller;

import com.fleet.maintenanceservice.entity.MaintenanceRecord;
import com.fleet.maintenanceservice.service.MaintenanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/maintenance")
@CrossOrigin(origins = "http://localhost:5173")
public class MaintenanceController {
    @Autowired private MaintenanceService service;

    // ENDPOINT: Вызывается Fleet Service для записи лога пробега
    @PostMapping("/log-mileage")
    public ResponseEntity<?> logMileage(@RequestParam Long vehicleId, @RequestParam Double mileage) {
        service.logMileageFromSync(vehicleId, mileage);
        return ResponseEntity.ok().build();
    }

    // ENDPOINT: Добавить запись о ТО (вызывается фронтендом)
    @PostMapping("/record")
    public MaintenanceRecord addRecord(@RequestBody MaintenanceRecord record) {
        return service.saveRecord(record);
    }

    // ENDPOINT: Получить историю по ID машины
    @GetMapping("/history/{vehicleId}")
    public List<MaintenanceRecord> getHistory(@PathVariable Long vehicleId) {
        return service.getHistory(vehicleId);
    }
}