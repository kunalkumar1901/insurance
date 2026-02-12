package com.example.auth.controller;

import com.example.auth.dto.AuthResponse;
import com.example.auth.dto.LoginRequest;
import com.example.auth.dto.RegisterRequest;
import com.example.auth.model.Role;
import com.example.auth.model.User;
import com.example.auth.repo.UserRepository;
import com.example.auth.security.JwtUtil;
import com.example.auth.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public AuthController(UserRepository repo, PasswordEncoder encoder,
                          AuthenticationManager authManager, JwtUtil jwtUtil,
                          UserService userService) {
        this.repo = repo;
        this.encoder = encoder;
        this.authManager = authManager;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.getUsername() == null || req.getPassword() == null) 
            return ResponseEntity.badRequest().body("username/password required");
        if (repo.existsByUsername(req.getUsername())) 
            return ResponseEntity.badRequest().body("Username exists");
        
        Role r;
        try { 
            r = Role.valueOf(req.getRole() == null ? "CUSTOMER" : req.getRole().toUpperCase()); 
        } catch (Exception ex) { 
            return ResponseEntity.badRequest().body("Invalid role"); 
        }
        
        if (r == Role.ADMIN) 
            return ResponseEntity.status(403).body("Cannot register as ADMIN");
        
        User u = new User();
        u.setUsername(req.getUsername());
        u.setPassword(encoder.encode(req.getPassword()));
        u.setEmail(req.getEmail());
        u.setRole(r);
        userService.save(u);
        return ResponseEntity.ok("Registered");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req.getUsername() == null || req.getPassword() == null)
            return ResponseEntity.badRequest().body("username/password required");
        if (req.getRole() == null)
            return ResponseEntity.badRequest().body("role required");
            
        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword()));
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
        
        User user = repo.findByUsername(req.getUsername()).orElseThrow();
        String suppliedRole = req.getRole().toUpperCase();
        
        if (!user.getRole().name().equals(suppliedRole)) {
            return ResponseEntity.status(403).body("Role mismatch");
        }
        
        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());
        return ResponseEntity.ok(new AuthResponse(token));
    }
}
