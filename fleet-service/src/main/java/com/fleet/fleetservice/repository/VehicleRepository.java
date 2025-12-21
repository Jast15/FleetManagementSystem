package com.fleet.fleetservice.repository;

import com.fleet.fleetservice.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    // Тут можно будет добавлять поиск по статусу или номеру
}