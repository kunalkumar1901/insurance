# Role-Based JWT Authentication API

A Spring Boot 3.5.10 application demonstrating role-based JWT authentication with three user roles: **ADMIN**, **CUSTOMER**, and **SURVEYOR**.

## Features

- **Three User Roles**: ADMIN, CUSTOMER, SURVEYOR
- **JWT Token Authentication**: Stateless authentication using JJWT
- **Role-Based Access Control**: Different endpoints for different roles
- **Password Security**: BCrypt hashing for password storage
- **MySQL Database**: Persistent user storage
- **Role Validation**: Login requires role parameter matching stored role
- **Admin Creation**: Restricted to existing admins; initial admin created via bootstrap

## Tech Stack

- Spring Boot 3.5.10
- Spring Security 6
- Spring Data JPA
- MySQL 8.0+
- JWT (JJWT 0.11.5)
- Java 17
- Maven

## Prerequisites

- Java 17+
- Maven 3.6+
- MySQL 8.0+

## Setup Instructions

### 1. Create MySQL Database

```sql
CREATE DATABASE roleauthdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or if you prefer, the application will create tables automatically on first run with `ddl-auto: update`.

### 2. Configure Database Connection

Edit `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/roleauthdb?useSSL=false&serverTimezone=UTC
    username: root          # Change if needed
    password: root          # Change if needed
```

### 3. Build the Project

```bash
mvn -U clean package -DskipTests
```

### 4. Run the Application

```bash
java -jar target/role-auth-0.0.1-SNAPSHOT.jar
```

**Expected output:**
```
Bootstrap: created admin user 'admin'
Started RoleAuthApplication in X.XXX seconds
```

### 5. Override Bootstrap Admin Credentials (Optional)

Set environment variables before running:

```bash
# Windows PowerShell
$env:ADMIN_USERNAME = "customadmin"
$env:ADMIN_PASSWORD = "custompassword"
java -jar target/role-auth-0.0.1-SNAPSHOT.jar

# Linux/Mac
export ADMIN_USERNAME=customadmin
export ADMIN_PASSWORD=custompassword
java -jar target/role-auth-0.0.1-SNAPSHOT.jar
```

## API Endpoints

### Public Endpoints

- **POST /api/register** - Register a new user (CUSTOMER or SURVEYOR only)
- **POST /api/login** - Login and receive JWT token

### Protected Endpoints (Requires JWT Token)

- **POST /api/admin/create** - Create a new admin user (ADMIN role only)

## Request/Response Examples

### 1. Register Customer

**Request:**
```bash
curl -X POST http://localhost:8080/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "password": "password123",
    "email": "alice@example.com",
    "role": "CUSTOMER"
  }'
```

**Response:**
```
200 OK
"Registered"
```

### 2. Login

**Request:**
```bash
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "password": "password123",
    "role": "CUSTOMER"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole...."
}
```

### 3. Create Admin (Admin Only)

**Request:**
```bash
curl -X POST http://localhost:8080/api/admin/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{
    "username": "admin2",
    "password": "admin2pass",
    "email": "admin2@example.com"
  }'
```

**Response:**
```
200 OK
"Admin user created successfully"
```

## Testing with Postman

1. Import the collection: `postman/RoleAuth.postman_collection.json`
2. Create environment variables:
   - `customerToken` - Will be set after login
   - `adminToken` - Will be set after admin login
3. Run the collection in order

## Key Security Features

1. **Password Hashing**: All passwords hashed with BCrypt
2. **JWT Token Claims**: Include `userId`, `username`, `role`, and expiration
3. **Stateless Authentication**: No server-side sessions
4. **Role-based Authorization**: `@PreAuthorize` annotations on endpoints
5. **CSRF Protection**: Disabled for stateless API
6. **Role Validation Login**: Must supply correct role during login

## Error Responses

- **400 Bad Request**: Invalid input, missing fields
- **401 Unauthorized**: Invalid credentials
- **403 Forbidden**: Role mismatch, insufficient permissions
- **404 Not Found**: User not found
- **500 Internal Server Error**: Server error

## JWT Token Structure

```
Header: { "alg": "HS256" }
Payload: {
  "sub": "username",
  "userId": 1,
  "role": "CUSTOMER",
  "iat": 1644422400,
  "exp": 1644508800
}
```

## Default Admin Credentials

- **Username**: admin
- **Password**: admin
- **Role**: ADMIN

Change these immediately in production!

## Database Schema

### users table

```sql
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  role VARCHAR(50) NOT NULL
);
```

## Project Structure

```
src/
├── main/
│   ├── java/com/example/auth/
│   │   ├── RoleAuthApplication.java      # Main Spring Boot class
│   │   ├── config/BootstrapRunner.java    # Bootstrap initial admin
│   │   ├── controller/
│   │   │   ├── AuthController.java        # Register & login
│   │   │   └── AdminController.java       # Admin operations
│   │   ├── dto/
│   │   │   ├── RegisterRequest.java
│   │   │   ├── LoginRequest.java
│   │   │   └── AuthResponse.java
│   │   ├── exception/ApiExceptionHandler.java  # Global error handling
│   │   ├── model/
│   │   │   ├── User.java                  # User entity
│   │   │   └── Role.java                  # Role enum
│   │   ├── repo/UserRepository.java       # Database access
│   │   ├── security/
│   │   │   ├── JwtUtil.java              # JWT generation/validation
│   │   │   ├── JwtFilter.java            # JWT filter
│   │   │   └── SecurityConfig.java       # Security configuration
│   │   └── service/UserService.java      # Business logic
│   └── resources/
│       └── application.yml                # Configuration
└── test/
    └── java/com/example/auth/            # Test classes
```

## Troubleshooting

### Port Already in Use
Change port in `application.yml`:
```yaml
server:
  port: 8081
```

### Database Connection Failed
- Ensure MySQL is running
- Check username/password in `application.yml`
- Verify database `roleauthdb` exists

### JWT Token Expired
The default expiration is 24 hours. Change in `application.yml`:
```yaml
jwt:
  expiration: 86400000  # milliseconds
```

### ADMIN Registration Attempt
Public registration explicitly blocks ADMIN role. Use `/api/admin/create` endpoint (requires existing admin token).

## Performance Notes

- Passwords are hashed with BCrypt (computationally expensive by design)
- JWT tokens are self-contained; no database lookup on validation
- Database indexes on `username` for fast lookups

## License

MIT License - See LICENSE file

## Support

For issues or questions, contact the development team.
