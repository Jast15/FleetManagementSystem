package com.fleet.maintenanceservice.service;

import com.fleet.maintenanceservice.entity.MaintenanceRecord;
import com.fleet.maintenanceservice.entity.OdometerLog;
import com.fleet.maintenanceservice.repository.MaintenanceRepository;
import com.fleet.maintenanceservice.repository.OdometerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MaintenanceService {

    @Autowired private MaintenanceRepository maintenanceRepo;
    @Autowired private OdometerRepository odometerRepo;

    // Вызывается Fleet Service для синхронизации лога пробега
    public void logMileageFromSync(Long vehicleId, Double newMileage) {
        OdometerLog log = new OdometerLog();
        log.setVehicleId(vehicleId);
        log.setMileage(newMileage);
        log.setTimestamp(LocalDateTime.now());
        odometerRepo.save(log);
    }

    // Сохранение записи о ТО (вызывается фронтендом)
    public MaintenanceRecord saveRecord(MaintenanceRecord record) {
        // Здесь можно добавить логику проверки: не должен ли статус машины стать 'MAINTENANCE' в Fleet Service
        return maintenanceRepo.save(record);
    }

    // Получить историю ТО
    public List<MaintenanceRecord> getHistory(Long vehicleId) {
        return maintenanceRepo.findByVehicleId(vehicleId);
    }
}