# Project Flow — Role-Based JWT Authentication API

This document explains the runtime flow and major components of the application.

1. Startup
- Spring Boot starts the application and loads beans.
- `BootstrapRunner` creates an initial admin user if none exists.

2. Registration
- Endpoint: `POST /api/register` (in `AuthController`).
- Input: `RegisterRequest` (username, password, email, role).
- `UserService` hashes the password with BCrypt and persists the `User` entity (ADMIN role forbidden here).

3. Login
- Endpoint: `POST /api/login` (in `AuthController`).
- Input: `LoginRequest` (username, password, role).
- `UserService` verifies credentials and role.
- On success, `JwtUtil.generateToken(...)` creates a JWT with claims: `userId`, `username`, `role`, `iat`, `exp`.
  - Uses a secure `Key` derived from `jwt.secret` in `application.yml`.
  - Token expiration is configured via `jwt.expiration`.

4. Request Authentication (Incoming requests)
- `JwtFilter` (registered in `SecurityConfig`) inspects the `Authorization` header.
- If `Bearer <token>` is present, `JwtUtil.validateToken(token)` verifies signature and expiry.
- `JwtUtil.getClaims(token)` extracts claims; `JwtFilter` sets a `UsernamePasswordAuthenticationToken` with `ROLE_<role>`.
- Spring Security enforces access rules configured in `SecurityConfig` and any `@PreAuthorize` annotations.

5. Admin Operations
- Endpoint: `POST /api/admin/create` (in `AdminController`) requires `ADMIN` role.
- The controller creates new admin users (only allowed for authenticated admins).

6. Security notes / Best practices
- Keep `jwt.secret` secret and at least 32 bytes for HS256.
- Use HTTPS in production so tokens are transmitted securely.
- Rotate secrets and shorten token lifetimes for higher security.
- Revoke tokens or maintain a token blacklist if immediate invalidation is required.

Files to inspect:
- `src/main/java/com/example/auth/controller/AuthController.java`
- `src/main/java/com/example/auth/controller/AdminController.java`
- `src/main/java/com/example/auth/service/UserService.java`
- `src/main/java/com/example/auth/security/JwtUtil.java`
- `src/main/java/com/example/auth/security/JwtFilter.java`
- `src/main/resources/application.yml`

Quick run (after building):

```powershell
mvn -U clean package -DskipTests
java -jar target/role-auth-0.0.1-SNAPSHOT.jar
```

That's the high-level flow; open any file above if you want a deeper walk-through or sequence diagram.