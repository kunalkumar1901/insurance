# 📊 Project Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (POSTMAN/Browser)                │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Register    │  │    Login     │  │  Use Token   │          │
│  │   Request    │  │   Request    │  │   Request    │          │
│  └────────┬─────┘  └────────┬─────┘  └────────┬─────┘          │
└───────────┼─────────────────┼─────────────────┼────────────────┘
            │                 │                 │
    ┌───────▼─────────────────▼─────────────────▼────────────┐
    │                    SPRING SECURITY LAYER               │
    │  ┌──────────────────────────────────────────────────┐  │
    │  │  JwtFilter                                       │  │
    │  │  - Extract token from header                     │  │
    │  │  - Validate token signature                      │  │
    │  │  - Check token expiration                        │  │
    │  │  - Load user authorities                         │  │
    │  └──────────────────────────────────────────────────┘  │
    └──────────────────────────┬───────────────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────────┐
    │              CONTROLLER LAYER (13 Endpoints)             │
    │                                                          │
    │  ┌─────────────────────┐  ┌─────────────────────┐      │
    │  │  AuthController     │  │  TokenController    │      │
    │  │  - Register         │  │  - Verify token     │      │
    │  │  - Login            │  └─────────────────────┘      │
    │  └─────────────────────┘                               │
    │  ┌─────────────────────┐  ┌─────────────────────┐      │
    │  │  UserController     │  │  AdminController    │      │
    │  │  - GET profile      │  │  - GET all users    │      │
    │  │  - PUT profile      │  │  - GET user by ID   │      │
    │  │  - DELETE profile   │  │  - PUT user         │      │
    │  │                     │  │  - DELETE user      │      │
    │  │                     │  │  - CREATE admin     │      │
    │  └─────────────────────┘  └─────────────────────┘      │
    └──────────────────────────┬───────────────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────────┐
    │              SERVICE LAYER                              │
    │  ┌────────────────────────────────────────────────────┐ │
    │  │  UserService                                       │ │
    │  │  - LoadUserByUsername (Spring interface)          │ │
    │  │  - Save user                                      │ │
    │  └────────────────────────────────────────────────────┘ │
    │  ┌────────────────────────────────────────────────────┐ │
    │  │  JwtUtil                                           │ │
    │  │  - Generate token                                 │ │
    │  │  - Validate token                                 │ │
    │  │  - Extract claims                                 │ │
    │  └────────────────────────────────────────────────────┘ │
    └──────────────────────────┬───────────────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────────┐
    │              REPOSITORY LAYER                           │
    │  ┌────────────────────────────────────────────────────┐ │
    │  │  UserRepository (Spring Data JPA)                 │ │
    │  │  - findByUsername                                 │ │
    │  │  - existsByUsername                               │ │
    │  │  - findById                                       │ │
    │  │  - findAll                                        │ │
    │  │  - save, delete                                   │ │
    │  └────────────────────────────────────────────────────┘ │
    └──────────────────────────┬───────────────────────────────┘
                               │
    ┌──────────────────────────▼──────────────────────────────┐
    │              DATABASE LAYER (MySQL)                      │
    │  ┌────────────────────────────────────────────────────┐ │
    │  │  USERS TABLE                                       │ │
    │  │  id (BIGINT)                                       │ │
    │  │  username (VARCHAR 255) - UNIQUE                  │ │
    │  │  password (VARCHAR 255) - BCrypt hashed           │ │
    │  │  email (VARCHAR 255) - UNIQUE                     │ │
    │  │  role (VARCHAR 50) - ADMIN/CUSTOMER/SURVEYOR      │ │
    │  └────────────────────────────────────────────────────┘ │
    └─────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
User Action                 API Request                  Server Processing
══════════════════════════════════════════════════════════════════════════════

1. REGISTER
┌──────────┐
│ Register │      POST /api/register         ┌─────────────────────────┐
│  User    │──────────────────────────────▶  │ Check if user exists    │
│ alice    │      {username, password,       │ Hash password (BCrypt)  │
│ pass:123 │       email, role}              │ Save to database        │
└──────────┘                                 │ Return: "Registered"    │
                                             └──────────┬──────────────┘
                                                        │
2. LOGIN                                                │
┌──────────┐                                           │
│ Login    │      POST /api/login           ┌──────────▼──────────────┐
│  alice   │───────────────────────────▶    │ Verify password hash    │
│ pass:123 │      {username, password,      │ Verify role matches     │
│ role:CUS │       role}                     │ Generate JWT token      │
└──────────┘                                 │ Return: {token: "..."}  │
                                             └──────────┬──────────────┘
                                                        │
                                             ┌──────────▼──────────────┐
                                    TOKEN: eyJhbGciOiJIUzI1NiJ9.
                                             eyJzdWIiOiJhbGljZSIs...
                                             └──────────┬──────────────┘
                                                        │
3. VERIFY TOKEN                                         │
┌──────────┐                                           │
│ Verify   │      POST /api/verify-token   ┌──────────▼──────────────┐
│ Token    │───────────────────────────▶    │ Extract token parts     │
│ in GUI   │      {token: "..."}            │ Verify signature        │
│          │                                 │ Check expiration        │
└──────────┘                                 │ Extract claims          │
                                             │ Return: {               │
                                             │   valid: true,          │
                                             │   username: "alice",    │
                                             │   role: "CUSTOMER",     │
                                             │   expiresAt: "..."      │
                                             │ }                       │
                                             └──────────┬──────────────┘
                                                        │
4. USE TOKEN TO GET PROFILE                            │
┌──────────┐                                           │
│ GET      │      GET /api/user/profile    ┌──────────▼──────────────┐
│ Profile  │      Header: Authorization:   │ Extract username from   │
│ with     │      Bearer eyJhbGc...        │ token                   │
│ Token    │                                 │ Find user in database   │
└──────────┘                                 │ Return user data        │
                                             └─────────────────────────┘
```

---

## JWT Token Structure

```
Encoded Token:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole... . aBc123XYZ...
│                    │ │                                          │ │           │
Header (Base64)      │ Payload (Base64)                          │ Signature
                     │ │                                          │
                    Separator (.)                               Separator (.)


Decoded Token:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

HEADER (JSON):
{
  "alg": "HS256"
}

PAYLOAD (JSON):
{
  "sub": "alice",           ◄─ Username
  "userId": 1,              ◄─ User ID from database
  "role": "CUSTOMER",       ◄─ User's role
  "iat": 1707561600,        ◄─ Issued at (timestamp)
  "exp": 1707648000         ◄─ Expires at (timestamp)
}

SIGNATURE:
HMACSHA256(header + "." + payload, "ChangeThisSecretAtLeast32CharsLongForDev1234")


TOKEN TIMELINE:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

iat = 1707561600 ──────▶ Token created
Feb 11, 12:00:00 UTC    ✓ Token valid
                        ✓ Can access API

                        ⏳ 24 hours pass

exp = 1707648000 ──────▶ Token expires
Feb 12, 12:00:00 UTC    ✗ Token invalid
                        ✗ Returns 401 Unauthorized
                        ✗ User must login again
```

---

## Role-Based Access Control

```
┌─────────────────────────────────────────────────────────────────┐
│                    API ENDPOINT ROUTING                         │
└─────────────────────────────────────────────────────────────────┘

PUBLIC ENDPOINTS (No Authentication Required)
┌──────────────────────────────────────────────────────┐
│ POST /api/register                                   │
│ └─ Anyone can register as CUSTOMER or SURVEYOR      │
│                                                      │
│ POST /api/login                                      │
│ └─ Anyone can login with valid credentials         │
│                                                      │
│ POST /api/verify-token                              │
│ └─ Anyone can verify a token                        │
└──────────────────────────────────────────────────────┘

USER ENDPOINTS (Any Authenticated User)
┌──────────────────────────────────────────────────────┐
│ GET /api/user/profile                                │
│ └─ View own profile (username, email, role)         │
│    Required: Valid JWT token                        │
│    ✓ CUSTOMER can access                            │
│    ✓ SURVEYOR can access                            │
│    ✓ ADMIN can access                               │
│                                                      │
│ PUT /api/user/profile                                │
│ └─ Update own email/password                        │
│    Required: Valid JWT token                        │
│    ✓ CUSTOMER can update own account                │
│    ✓ SURVEYOR can update own account                │
│    ✓ ADMIN can update own account                   │
│                                                      │
│ DELETE /api/user/profile                             │
│ └─ Delete own account                               │
│    Required: Valid JWT token                        │
│    ✓ CUSTOMER can delete own account                │
│    ✓ SURVEYOR can delete own account                │
│    ✓ ADMIN can delete own account                   │
└──────────────────────────────────────────────────────┘

ADMIN ENDPOINTS (ADMIN Role Only)
┌──────────────────────────────────────────────────────┐
│ GET /api/admin/users                                 │
│ └─ View all users in system                         │
│    Required: ADMIN role + valid JWT token           │
│    ✓ ADMIN can access                               │
│    ✗ CUSTOMER denied (403 Forbidden)                │
│    ✗ SURVEYOR denied (403 Forbidden)                │
│                                                      │
│ GET /api/admin/user/{id}                             │
│ └─ View specific user details                       │
│    Required: ADMIN role + valid JWT token           │
│    ✓ ADMIN can access                               │
│    ✗ CUSTOMER denied                                │
│    ✗ SURVEYOR denied                                │
│                                                      │
│ PUT /api/admin/user/{id}                             │
│ └─ Update any user (name, email, role)              │
│    Required: ADMIN role + valid JWT token           │
│    ✓ ADMIN can update other users                   │
│    ✗ CUSTOMER cannot update other users             │
│    ✗ SURVEYOR cannot update other users             │
│                                                      │
│ DELETE /api/admin/user/{id}                          │
│ └─ Delete any user from system                      │
│    Required: ADMIN role + valid JWT token           │
│    ✓ ADMIN can delete other users                   │
│    ✗ CUSTOMER cannot delete other users             │
│    ✗ SURVEYOR cannot delete other users             │
│                                                      │
│ POST /api/admin/create                               │
│ └─ Create new admin user                            │
│    Required: ADMIN role + valid JWT token           │
│    ✓ ADMIN can create other admins                  │
│    ✗ CUSTOMER cannot create admins                  │
│    ✗ SURVEYOR cannot create admins                  │
└──────────────────────────────────────────────────────┘
```

---

## CRUD Operations Matrix

```
              CREATE   READ        UPDATE            DELETE
              ────────────────────────────────────────────────

USER          Register  Profile      Update own profile  Delete own
OPERATIONS    (own)     (own)        (email/password)    account

ADMIN         Create    All users    Any user details    Any user
OPERATIONS    Admin     (with IDs)   (role/password)     account
```

---

## Request/Response Flow

```
CLIENT                          SERVER
══════════════════════════════════════════════════════════════

Request:
POST /api/login
Content-Type: application/json
{
  "username": "alice",
  "password": "password123",
  "role": "CUSTOMER"
}
              ─────────────────────────▶

                              Process:
                              1. Find user by username
                              2. Verify password vs hash
                              3. Verify role matches
                              4. Generate JWT token
                              5. Create response

Response:
◀─────────────────────────
200 OK
Content-Type: application/json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwioleVJvbGUiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.aBc123XYZ..."
}


Now use token in next request:
GET /api/user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwioleVJvbGUiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.aBc123XYZ...
              ─────────────────────────▶

                              Process:
                              1. Extract token from header
                              2. Verify signature
                              3. Check expiration
                              4. Extract username
                              5. Find user
                              6. Return user data

Response:
◀─────────────────────────
200 OK
{
  "id": 1,
  "username": "alice",
  "email": "alice@example.com",
  "role": "CUSTOMER"
}
```

---

## Security Workflow

```
Token Validation Process:
═════════════════════════════════════════════════════════════

Token Received:
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole...
        │
        ▼

Step 1: PARSE TOKEN
┌──────────────────────────────────────┐
│ Split by "."                         │
│ header | payload | signature         │
└──────────┬───────────────────────────┘
           │
           ▼

Step 2: VERIFY SIGNATURE
┌──────────────────────────────────────┐
│ Recalculate signature:               │
│ HMACSHA256(header.payload, secret)   │
│                                      │
│ Compare with received signature      │
│ ✓ Match = Token authentic            │
│ ✗ No match = Reject (401)            │
└──────────┬───────────────────────────┘
           │
           ▼

Step 3: CHECK EXPIRATION
┌──────────────────────────────────────┐
│ Extract "exp" from payload           │
│ Compare with current time            │
│                                      │
│ ✓ exp > now = Token valid            │
│ ✗ exp < now = Token expired (401)    │
└──────────┬───────────────────────────┘
           │
           ▼

Step 4: EXTRACT CLAIMS
┌──────────────────────────────────────┐
│ Decode payload (Base64)              │
│ {                                    │
│   "sub": "alice",                    │
│   "userId": 1,                       │
│   "role": "CUSTOMER"                 │
│ }                                    │
└──────────┬───────────────────────────┘
           │
           ▼

Step 5: AUTHORIZE REQUEST
┌──────────────────────────────────────┐
│ Check endpoint requirements:         │
│                                      │
│ /api/user/* → Any authenticated user │
│ /api/admin/* → ADMIN role only       │
│                                      │
│ ✓ User has permission = Allow        │
│ ✗ User lacks permission = Deny (403) │
└──────────┬───────────────────────────┘
           │
           ▼

Step 6: PROCESS REQUEST
┌──────────────────────────────────────┐
│ Use username from token to:          │
│ - Load user from database            │
│ - Check user permissions             │
│ - Load user's data                   │
│ - Return user's own data only        │
│ (unless ADMIN)                       │
└──────────────────────────────────────┘
```

---

**End of Diagrams - Reference this guide for visual understanding!**
