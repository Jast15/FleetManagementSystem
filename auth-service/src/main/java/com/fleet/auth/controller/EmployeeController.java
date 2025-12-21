package com.fleet.auth.controller;

import com.fleet.auth.entity.Employee;
import com.fleet.auth.repository.EmployeeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeRepository repo;

    public EmployeeController(EmployeeRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Employee> getAll() {
        return repo.findAll();
    }

    @PostMapping
    public Employee create(@RequestBody Employee e) {
        return repo.save(e);
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Employee> update(@PathVariable Long id, @RequestBody Employee d) {
        return repo.findById(id).map(e -> {
            e.setFirstName(d.getFirstName());
            e.setLastName(d.getLastName());
            e.setEmail(d.getEmail());
            e.setPosition(d.getPosition());
            return ResponseEntity.ok(repo.save(e));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (repo.existsById(id)) {
            repo.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}