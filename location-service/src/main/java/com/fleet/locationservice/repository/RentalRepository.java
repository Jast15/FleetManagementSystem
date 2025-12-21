package com.fleet.locationservice.repository;

import com.fleet.locationservice.entity.Rental;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RentalRepository extends JpaRepository<Rental, Long> {
    // Найти все аренды конкретной машины, сначала новые
    List<Rental> findByVehicleIdOrderByIdDesc(Long vehicleId);
}