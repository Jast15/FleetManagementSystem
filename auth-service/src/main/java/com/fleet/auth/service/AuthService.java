package com.fleet.auth.service;

import com.fleet.auth.dto.RegisterRequest;
import com.fleet.auth.entity.Employee;
import com.fleet.auth.entity.SystemUser;
import com.fleet.auth.repository.UserRepository;
import com.fleet.auth.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional // Гарантирует создание и сотрудника, и пользователя вместе
    public String register(RegisterRequest request) {
        Employee employee = new Employee();
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setPosition(request.getRole());

        SystemUser user = new SystemUser();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setEmployee(employee);

        userRepository.save(user);
        return "User registered successfully";
    }

    public String login(String username, String password) {
        Optional<SystemUser> userOpt = userRepository.findByUsername(username);
        
        if (userOpt.isPresent()) {
            SystemUser user = userOpt.get();
            if (passwordEncoder.matches(password, user.getPassword())) {
                return jwtUtil.generateToken(
                    user.getUsername(), 
                    user.getRole(), 
                    user.getEmployee() != null ? user.getEmployee().getId() : null
                );
            }
        }
        throw new RuntimeException("Invalid access");
    }
}