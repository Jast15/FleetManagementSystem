package com.fleet.locationservice.repository;

import com.fleet.locationservice.entity.SavedRoute;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RouteRepository extends JpaRepository<SavedRoute, Long> {
    List<SavedRoute> findByVehicleIdOrderByIdDesc(Long vehicleId);
}