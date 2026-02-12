# JWT Token Verification & Testing Guide

## How JWT Authentication Works in This Project

### 1. JWT Token Structure

Every JWT token has 3 parts separated by dots (`.`):

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole.aBc123XYZ
│                 │ │                                        │ │          │
└─────────────────┘ │ └────────────────────────────────────┘ │          │
      Header       │              Payload                    │          │
                   │                                         │          │
              Separator (.)                            Separator (.)   
                                                                    Signature
```

### 2. Token Claims (Payload Information)

When you decode a JWT token, the payload contains:

```json
{
  "sub": "alice",           // Username (subject)
  "userId": 1,              // User ID from database
  "role": "CUSTOMER",       // User role (ADMIN, CUSTOMER, SURVEYOR)
  "iat": 1707561600,        // Issued At (Unix timestamp)
  "exp": 1707648000         // Expiration (Unix timestamp)
}
```

- **sub**: Subject (username) - identifies the user
- **userId**: Unique user identifier in database
- **role**: User's role for authorization
- **iat**: When token was issued
- **exp**: When token expires (24 hours from creation)

### 3. How JWT Works in This Project

```
┌──────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                   │
└──────────────────────────────────────────────────────────┘

1. USER REGISTERS
   POST /api/register
   {
     "username": "alice",
     "password": "password123",
     "email": "alice@example.com",
     "role": "CUSTOMER"
   }
   ✓ User stored in database with hashed password

2. USER LOGS IN
   POST /api/login
   {
     "username": "alice",
     "password": "password123",
     "role": "CUSTOMER"
   }
   ✓ Password verified against hash
   ✓ Role verified against stored role
   ✓ JWT token generated and returned

3. USER USES TOKEN FOR REQUESTS
   GET /api/user/profile
   Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSI...
   
   ✓ Token signature verified
   ✓ Token not expired
   ✓ Claims extracted (username, role, etc.)
   ✓ Request processed with user's permissions

4. TOKEN EXPIRES
   After 24 hours, token becomes invalid
   User must login again to get new token
```

## How to Verify JWT Tokens

### Method 1: Using the API Endpoint (Easiest)

**Endpoint**: `POST /api/verify-token`

**Request Body**:
```json
{
  "token": "your_jwt_token_here"
}
```

**Example with cURL**:
```bash
curl -X POST http://localhost:8081/api/verify-token \
  -H "Content-Type: application/json" \
  -d '{"token":"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwiole..."}'
```

**Response (Valid Token)**:
```json
{
  "valid": true,
  "username": "alice",
  "userId": 1,
  "role": "CUSTOMER",
  "issuedAt": "2024-02-11T12:00:00Z",
  "expiresAt": "2024-02-12T12:00:00Z"
}
```

**Response (Invalid Token)**:
```json
"Invalid or expired token"
```

### Method 2: Using JWT.io (Online Decoder)

1. Go to https://jwt.io
2. Copy your JWT token into the "Encoded" section
3. The "Decoded" section will show the header, payload, and signature
4. Scroll down to paste your secret key to verify the signature

**Important**: The secret key in this project is:
```
ChangeThisSecretAtLeast32CharsLongForDev1234
```

### Method 3: Manual Decoding in Postman

1. Get your token from the login response
2. Use a Pre-request Script in Postman to decode it:

```javascript
// Paste this in Pre-request Script tab
const token = pm.environment.get("customerToken");
const parts = token.split('.');

// Decode payload (middle part)
const payload = JSON.parse(atob(parts[1]));
console.log("Token Claims:", payload);

pm.environment.set("tokenUsername", payload.sub);
pm.environment.set("tokenRole", payload.role);
pm.environment.set("tokenExpiry", new Date(payload.exp * 1000));
```

### Method 4: Using the Verify Endpoint in Postman

1. In Postman, go to folder **"7. JWT VERIFICATION - Decode Token"**
2. Request: **"Verify JWT Token (Test Endpoint)"**
3. Replace `{{customerToken}}` with your actual token or:
   - Login first (Request 2.1 or 2.2)
   - The token is automatically saved to `customerToken` variable
4. Send the request
5. See decoded token information in the response

## Postman Setup Instructions

### 1. Import the Collection

1. Open Postman
2. Click **Import** → **Upload Files**
3. Select `RoleAuth-Postman-Collection.json`
4. Collection will appear in your workspace

### 2. Create Environment Variables

These are auto-set, but here's what they contain:

| Variable | Purpose | Auto-Set | Manual Set |
|----------|---------|----------|-----------|
| `customerToken` | JWT token for customer user | Login request 2.1 | ✓ |
| `adminToken` | JWT token for admin user | Login request 2.3 | ✓ |
| `surveyorToken` | JWT token for surveyor user | Login request 2.2 | ✓ |
| `customerUsername` | Username of customer | Auto | alice |
| `adminUsername` | Username of admin | Auto | admin |

### 3. Test the Flow

**Step 1: Register Users** (Skip if already registered)
- Open folder **1. PUBLIC - Register User**
- Run: "Register as CUSTOMER"
- Run: "Register as SURVEYOR"

**Step 2: Get Tokens**
- Open folder **2. PUBLIC - Login & Get JWT Token**
- Run: "Login as CUSTOMER (alice)" → Saves `customerToken`
- Run: "Login as ADMIN (admin)" → Saves `adminToken`

**Step 3: Verify Tokens**
- Open folder **7. JWT VERIFICATION - Decode Token**
- Run: "Verify JWT Token (Test Endpoint)"
- See the decoded claims!

**Step 4: Test Protected Endpoints**
- Open folder **4. CRUD - Get User Profile**
- Run: "Get Current User Profile"
- See your user information!

**Step 5: Test CRUD Operations**
- Open folder **5. CRUD - Update User**
- Run: "Update Own Profile"
- See changes reflected

## Understanding Token Claims

When you call `/api/verify-token`, you get:

```json
{
  "valid": true,
  "username": "alice",
  "userId": 1,
  "role": "CUSTOMER",
  "issuedAt": "2024-02-11T12:00:00.000+00:00",
  "expiresAt": "2024-02-12T12:00:00.000+00:00"
}
```

- **valid**: Whether token is valid and not expired
- **username**: The user who owns this token
- **userId**: Database ID of the user
- **role**: User's role (determines permissions)
- **issuedAt**: When the token was created
- **expiresAt**: When the token expires (24 hours later)

## Token Expiration

Default expiration time: **24 hours** (86400000 milliseconds)

Change in `application.yml`:
```yaml
jwt:
  expiration: 86400000  # milliseconds (24 hours)
  # 3600000 = 1 hour
  # 604800000 = 7 days
```

After token expires:
1. API returns **401 Unauthorized**
2. User must login again to get a new token
3. Old token is discarded and cannot be renewed

## Security Best Practices

### What You MUST Do:

1. **Change the JWT Secret** in `application.yml`:
   ```yaml
   jwt:
     secret: YourVerySecureSecretKeyAtLeast32CharactersLong123456
   ```
   - Use at least 32 characters
   - Use random characters, numbers, special symbols
   - Don't use the default secret in production

2. **Use HTTPS in Production**
   - JWT tokens should ALWAYS be sent over encrypted HTTPS
   - Never send tokens over plain HTTP

3. **Store Tokens Securely in Browser**
   - Store in httpOnly cookies (not localStorage)
   - Cookies are automatically sent with requests
   - More secure than localStorage

4. **Set Appropriate Expiration**
   - Short-lived tokens (1 hour) are more secure
   - Use refresh tokens for long-lived sessions
   - Current app uses 24 hours (for development)

5. **Validate on Every Request**
   - Every protected endpoint verifies the token
   - Invalid/expired tokens return 401 Unauthorized
   - Spring Security automatically handles this

### What You Should NOT Do:

❌ Don't share your JWT secret
❌ Don't commit secret keys to git
❌ Don't store tokens in localStorage (use httpOnly cookies)
❌ Don't log tokens or secrets
❌ Don't use simple/weak secrets
❌ Don't send tokens over HTTP (use HTTPS)
❌ Don't ignore token expiration

## Testing JWT in Your Application

### Test 1: Valid Token

```bash
# 1. Login to get token
curl -X POST http://localhost:8081/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123","role":"CUSTOMER"}'

# Response:
# {"token":"eyJhbGciOiJIUzI1NiJ9..."}

# 2. Use token to access protected endpoint
TOKEN="eyJhbGciOiJIUzI1NiJ9..."
curl -X GET http://localhost:8081/api/user/profile \
  -H "Authorization: Bearer $TOKEN"

# Response:
# {"id":1,"username":"alice","email":"alice@example.com","role":"CUSTOMER"}
```

### Test 2: Invalid Token

```bash
curl -X GET http://localhost:8081/api/user/profile \
  -H "Authorization: Bearer invalid_token_123"

# Response: 401 Unauthorized
```

### Test 3: Token Verification

```bash
TOKEN="eyJhbGciOiJIUzI1NiJ9..."
curl -X POST http://localhost:8081/api/verify-token \
  -H "Content-Type: application/json" \
  -d "{\"token\":\"$TOKEN\"}"

# Response shows decoded claims
```

### Test 4: Role-Based Authorization

```bash
# Customer trying to access ADMIN endpoint
CUSTOMER_TOKEN="customer_token_here"
curl -X GET http://localhost:8081/api/admin/users \
  -H "Authorization: Bearer $CUSTOMER_TOKEN"

# Response: 403 Forbidden - insufficient permissions
```

## Common Issues & Solutions

### Issue: "Invalid token" even though I just logged in

**Cause**: Token was not copied correctly or has special characters

**Solution**:
- Copy the entire token including quotes if present
- Use the auto-saved `customerToken` variable in Postman
- Test with `/api/verify-token` first

### Issue: Token expired immediately

**Cause**: System clock mismatch or very short expiration time

**Solution**:
- Check server time is correct
- Increase expiration in `application.yml`
- Clear browser cache and restart app

### Issue: Different tokens for same user

**Cause**: Each login generates a new token

**Solution**: This is normal! Each login creates a fresh token with current timestamp

### Issue: Can't access other user's data

**Cause**: Token only contains your own user info

**Solution**:
- Only ADMIN can view/edit other users
- Use `/api/admin/user/{id}` endpoints (ADMIN only)
- Regular users can only see their own profile

## Next Steps

1. ✅ Import Postman collection
2. ✅ Register and login to get tokens
3. ✅ Verify tokens using `/api/verify-token`
4. ✅ Test CRUD operations
5. ✅ Test role-based access (admin vs customer)
6. ✅ Review code in `JwtUtil.java` and `JwtFilter.java`
7. ✅ Change JWT secret for production
