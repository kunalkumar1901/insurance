package com.example.auth.controller;

import com.example.auth.security.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class TokenController {
    private final JwtUtil jwtUtil;

    public TokenController(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/verify-token")
    public ResponseEntity<?> verifyToken(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        
        if (token == null || token.isEmpty()) {
            return ResponseEntity.badRequest().body("Token is required");
        }

        if (!jwtUtil.validateToken(token)) {
            return ResponseEntity.status(401).body("Invalid or expired token");
        }

        try {
            Claims claims = jwtUtil.getClaims(token);
            Map<String, Object> response = new HashMap<>();
            response.put("valid", true);
            response.put("username", claims.getSubject());
            response.put("userId", claims.get("userId", Long.class));
            response.put("role", claims.get("role", String.class));
            response.put("issuedAt", claims.getIssuedAt());
            response.put("expiresAt", claims.getExpiration());
            
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            return ResponseEntity.status(401).body("Failed to parse token: " + ex.getMessage());
        }
    }
}
