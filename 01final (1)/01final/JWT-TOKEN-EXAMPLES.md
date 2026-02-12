# JWT Token Examples & Visual Guide

## What a Real JWT Token Looks Like

When you login, you get a response like this:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole0EiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.aBc123XYZ..."
}
```

## Breaking Down the Token

Every JWT has exactly **3 parts separated by dots** (`.`):

```
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole... . aBc123XYZ...
└──────────────────┘   └─────────────────────────────────────────┘   └──────────┘
      HEADER                       PAYLOAD                           SIGNATURE
```

---

## Part 1: Header (Decoded)

**Encoded**: `eyJhbGciOiJIUzI1NiJ9`

**Decoded**:
```json
{
  "alg": "HS256"
}
```

- `alg` = Algorithm used for signing (HS256 = HMAC SHA-256)
- This is standard for all JWT tokens in this project

---

## Part 2: Payload (Decoded)

**Encoded**: `eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole0EiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ`

**Decoded**:
```json
{
  "sub": "alice",
  "userId": 1,
  "role": "CUSTOMER",
  "iat": 1707561600,
  "exp": 1707648000
}
```

**What each field means:**

| Field | Example | Meaning |
|-------|---------|---------|
| `sub` | "alice" | Subject (Username) - who owns this token |
| `userId` | 1 | User's database ID |
| `role` | "CUSTOMER" | User's role (ADMIN, CUSTOMER, SURVEYOR) |
| `iat` | 1707561600 | Issued At - Unix timestamp when created |
| `exp` | 1707648000 | Expiration - Unix timestamp when expires |

**Timeline Example**:
```
iat = 1707561600 = 2024-02-11 12:00:00 UTC (When token created)
exp = 1707648000 = 2024-02-12 12:00:00 UTC (When token expires)
                                        ↑ 24 hours later
```

---

## Part 3: Signature

**Encoded**: `aBc123XYZ...` (much longer in reality)

**Not Decoded** - Signature is encrypted

This is created by combining:
1. The encoded header
2. The encoded payload
3. Your secret key
4. The signing algorithm (HS256)

```
SIGNATURE = HMACSHA256(
  base64(HEADER) + "." + base64(PAYLOAD),
  "ChangeThisSecretAtLeast32CharsLongForDev1234"
)
```

**Why the signature matters:**
- Proves the token wasn't tampered with
- Only valid if signed with the correct secret key
- Server verifies signature before accepting token

---

## Example 1: Customer Login Token

**When you login as customer "alice":**

```
Request:
POST /api/login
{
  "username": "alice",
  "password": "password123",
  "role": "CUSTOMER"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6Miwiole1EiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.xyz..."
}

Decoded Claims:
{
  "sub": "alice",
  "userId": 2,
  "role": "CUSTOMER",
  "iat": 1707561600,
  "exp": 1707648000
}
```

---

## Example 2: Admin Login Token

**When you login as admin:**

```
Request:
POST /api/login
{
  "username": "admin",
  "password": "admin",
  "role": "ADMIN"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsInVzZXJJZCI6MSwiole0EiOiJBRE1JTiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.abc..."
}

Decoded Claims:
{
  "sub": "admin",
  "userId": 1,
  "role": "ADMIN",
  "iat": 1707561600,
  "exp": 1707648000
}
```

**Key difference**: Role is "ADMIN" instead of "CUSTOMER"

---

## Example 3: Surveyor Login Token

**When you login as surveyor "bob":**

```
Request:
POST /api/login
{
  "username": "bob",
  "password": "password456",
  "role": "SURVEYOR"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJib2IiLCJ1c2VySWQiOjMsiole1EiOiJTVVJWRVlPUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.def..."
}

Decoded Claims:
{
  "sub": "bob",
  "userId": 3,
  "role": "SURVEYOR",
  "iat": 1707561600,
  "exp": 1707648000
}
```

---

## Token Verification Response Examples

### Valid Token Response

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MiwioleVJvbGUiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.xyz..."
}
```

**Response (200 OK):**
```json
{
  "valid": true,
  "username": "alice",
  "userId": 2,
  "role": "CUSTOMER",
  "issuedAt": "2024-02-11T12:00:00Z",
  "expiresAt": "2024-02-12T12:00:00Z"
}
```

✅ Token is valid and will work until expiration time

---

### Expired Token Response

**If current time is after `exp` timestamp:**

**Response (401 Unauthorized):**
```json
"Invalid or expired token"
```

❌ Token has expired - user must login again

---

### Invalid Token Response

**If token is tampered with or signature is wrong:**

**Response (401 Unauthorized):**
```json
"Invalid or expired token"
```

❌ Token signature doesn't match or is malformed

---

## Timeline: Token Lifecycle

```
Timeline of a JWT Token
═══════════════════════════════════════════════════════════════

USER LOGS IN
    │
    ↓
TOKEN CREATED
┌─────────────────────────────────────────────┐
│ Timestamp: 1707561600 (Feb 11, 12:00 UTC)  │
│ Claims: username, userId, role             │
│ Signed with secret key                      │
└─────────────────────────────────────────────┘
    │
    ↓ (Token stored on client - Postman, browser, etc.)
    │
NEXT 24 HOURS - TOKEN VALID
    │ ─ Can access protected endpoints
    │ ─ Can read user's own data
    │ ─ Can perform operations based on role
    │
    ↓
TOKEN EXPIRES
┌─────────────────────────────────────────────┐
│ Timestamp: 1707648000 (Feb 12, 12:00 UTC)  │
│ Token is now invalid                        │
│ API returns: 401 Unauthorized               │
└─────────────────────────────────────────────┘
    │
    ↓
USER MUST LOGIN AGAIN
    │
    ↓
NEW TOKEN CREATED (different exp timestamp)
```

---

## Using Token in API Requests

### Correct Format

```bash
curl -X GET http://localhost:8081/api/user/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MiwioleVJvbGUiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.xyz..."
```

**Key points:**
- Header name: `Authorization`
- Prefix: `Bearer ` (with space)
- Token: The full JWT string (all 3 parts)

---

### In Postman

**Header Tab:**
```
Key:       Authorization
Value:     Bearer {{customerToken}}
```

Or paste the full token:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSI...
```

---

## Comparing Different Users' Tokens

### User 1: Alice (Customer)
```json
{
  "sub": "alice",
  "userId": 2,
  "role": "CUSTOMER",
  "iat": 1707561600,
  "exp": 1707648000
}
```

Can access:
- ✅ `/api/user/profile` - own profile only
- ✅ `/api/user/profile` (PUT/DELETE) - own account only
- ❌ `/api/admin/users` - not authorized

---

### User 2: Admin
```json
{
  "sub": "admin",
  "userId": 1,
  "role": "ADMIN",
  "iat": 1707561600,
  "exp": 1707648000
}
```

Can access:
- ✅ `/api/user/profile` - own profile
- ✅ `/api/admin/users` - all users
- ✅ `/api/admin/user/{id}` - any user
- ✅ `/api/admin/user/{id}` (PUT) - update any user
- ✅ `/api/admin/user/{id}` (DELETE) - delete any user

---

### User 3: Bob (Surveyor)
```json
{
  "sub": "bob",
  "userId": 3,
  "role": "SURVEYOR",
  "iat": 1707561600,
  "exp": 1707648000
}
```

Can access:
- ✅ `/api/user/profile` - own profile only
- ✅ `/api/user/profile` (PUT/DELETE) - own account only
- ❌ `/api/admin/users` - not authorized

---

## How Server Verifies Token

When you send a request with a token:

```
1. SERVER RECEIVES REQUEST
   Authorization: Bearer eyJhbGci...

2. EXTRACT TOKEN
   token = "eyJhbGci..."

3. SPLIT INTO 3 PARTS
   header = "eyJhbGci"
   payload = "eyJzdWI..."
   signature = "xyz..."

4. VERIFY SIGNATURE
   expected_sig = HMACSHA256(
     header + "." + payload,
     secret
   )
   ✓ If signature matches → token valid
   ✗ If signature doesn't match → reject token

5. EXTRACT CLAIMS
   {
     "sub": "alice",
     "userId": 2,
     "role": "CUSTOMER",
     "exp": 1707648000
   }

6. CHECK EXPIRATION
   if (current_time < exp_timestamp) {
     ✓ Token not expired → continue
   } else {
     ✗ Token expired → return 401
   }

7. PROCESS REQUEST
   Process request using user context
   Response includes user's own data only
   (Unless user is ADMIN)
```

---

## Common Token Issues & Solutions

### Issue 1: Token Suddenly Becomes Invalid

**Reason**: Token expired (24 hours passed)

**Solution**:
```bash
# Login again to get fresh token
curl -X POST http://localhost:8081/api/login \
  -d '{"username":"alice","password":"password123","role":"CUSTOMER"}'
```

---

### Issue 2: "401 Unauthorized" Even With Token

**Reasons**:
1. Token is expired
2. Token signature is invalid
3. Secret key changed on server
4. Token was corrupted/altered

**Solution**:
```bash
# Verify token first
curl -X POST http://localhost:8081/api/verify-token \
  -d '{"token":"your_token"}'

# If invalid, login again
curl -X POST http://localhost:8081/api/login \
  -d '{"username":"alice","password":"password123","role":"CUSTOMER"}'
```

---

### Issue 3: "403 Forbidden" on Admin Endpoint

**Reason**: Token has CUSTOMER/SURVEYOR role, but endpoint requires ADMIN

**Solution**:
```bash
# Login as admin user
curl -X POST http://localhost:8081/api/login \
  -d '{"username":"admin","password":"admin","role":"ADMIN"}'

# Use admin token for admin endpoints
curl -X GET http://localhost:8081/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### Issue 4: Can't See Other Users' Data

**Reason**: Only ADMIN can view other users

**Your options:**
1. Login as ADMIN to view all users
2. As regular user, you can only see your own profile

```bash
# As regular user - only your profile
curl -X GET http://localhost:8081/api/user/profile \
  -H "Authorization: Bearer CUSTOMER_TOKEN"

# As admin - view any user
curl -X GET http://localhost:8081/api/admin/user/2 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## Decoding Tokens (3 Methods)

### Method 1: JWT.io (Easiest)

1. Go to https://jwt.io
2. Paste token in "Encoded" field
3. See decoded values in "Decoded" field

---

### Method 2: Postman Script

Add to Pre-request Script:

```javascript
const token = pm.environment.get("customerToken");
const parts = token.split('.');
const payload = JSON.parse(atob(parts[1]));

console.log("Token Claims:", payload);
console.log("Username:", payload.sub);
console.log("Role:", payload.role);
console.log("Expires:", new Date(payload.exp * 1000));
```

---

### Method 3: API Endpoint

```bash
curl -X POST http://localhost:8081/api/verify-token \
  -H "Content-Type: application/json" \
  -d '{"token":"your_token_here"}'
```

Response:
```json
{
  "valid": true,
  "username": "alice",
  "userId": 2,
  "role": "CUSTOMER",
  "issuedAt": "2024-02-11T12:00:00Z",
  "expiresAt": "2024-02-12T12:00:00Z"
}
```

---

## Token Security Best Practices

### ✅ DO:
- ✅ Store token in httpOnly cookie (not localStorage)
- ✅ Send over HTTPS only
- ✅ Include token in Authorization header
- ✅ Verify token expiration time
- ✅ Re-login when token expires
- ✅ Use strong JWT secret
- ✅ Log out = delete token from client

### ❌ DON'T:
- ❌ Store token in localStorage
- ❌ Send token in URL
- ❌ Send token over HTTP
- ❌ Log/print tokens
- ❌ Share token with others
- ❌ Use weak secret key
- ❌ Ignore token expiration

---

## Testing Token Flow in Postman

### Step 1: Register
```
POST /api/register
Body: {
  "username": "alice",
  "password": "password123",
  "email": "alice@example.com",
  "role": "CUSTOMER"
}
Response: "Registered"
```

### Step 2: Login
```
POST /api/login
Body: {
  "username": "alice",
  "password": "password123",
  "role": "CUSTOMER"
}
Response: {
  "token": "eyJhbGci..."
}
```

### Step 3: Verify Token
```
POST /api/verify-token
Body: {
  "token": "eyJhbGci..."
}
Response: Decoded claims with expiration
```

### Step 4: Use Token
```
GET /api/user/profile
Header: Authorization: Bearer eyJhbGci...
Response: Your user information
```

---

That's how JWT tokens work in your project! 🎉
