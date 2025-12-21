package com.fleet.auth.repository;

import com.fleet.auth.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    // Наследует все стандартные методы: findAll, save, deleteById и т.д.
}