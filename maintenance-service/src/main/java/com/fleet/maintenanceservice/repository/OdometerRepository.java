package com.fleet.maintenanceservice.repository;

import com.fleet.maintenanceservice.entity.OdometerLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OdometerRepository extends JpaRepository<OdometerLog, Long> {}