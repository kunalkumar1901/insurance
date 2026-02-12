package com.example.auth.controller;

import com.example.auth.dto.UpdateProfileRequest;
import com.example.auth.model.User;
import com.example.auth.repo.UserRepository;
import com.example.auth.security.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
public class UserController {
    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public UserController(UserRepository repo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.repo = repo;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    private String extractUsernameFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7);
        try {
            Claims claims = jwtUtil.getClaims(token);
            return claims.getSubject();
        } catch (Exception ex) {
            return null;
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("Authorization") String authHeader) {
        String username = extractUsernameFromToken(authHeader);
        if (username == null) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        Optional<User> userOpt = repo.findByUsername(username);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }

        User user = userOpt.get();
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody UpdateProfileRequest req) {
        String username = extractUsernameFromToken(authHeader);
        if (username == null) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        Optional<User> userOpt = repo.findByUsername(username);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }

        User user = userOpt.get();
        
        if (req.getEmail() != null && !req.getEmail().isEmpty()) {
            user.setEmail(req.getEmail());
        }
        
        if (req.getPassword() != null && !req.getPassword().isEmpty()) {
            user.setPassword(encoder.encode(req.getPassword()));
        }

        repo.save(user);
        return ResponseEntity.ok("Profile updated successfully");
    }

    @DeleteMapping("/profile")
    public ResponseEntity<?> deleteProfile(@RequestHeader("Authorization") String authHeader) {
        String username = extractUsernameFromToken(authHeader);
        if (username == null) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        Optional<User> userOpt = repo.findByUsername(username);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }

        repo.delete(userOpt.get());
        return ResponseEntity.ok("Account deleted successfully");
    }
}
