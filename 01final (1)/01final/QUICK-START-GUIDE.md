# Quick Start Guide - JWT Authentication & CRUD Operations

## 🚀 5-Minute Setup

### Step 1: Start Your Application
```bash
cd c:\Users\Shivam.P\Downloads\01final
java -jar target/role-auth-0.0.1-SNAPSHOT.jar
```

Expected output:
```
Bootstrap: created admin user 'admin'
Started RoleAuthApplication in X.XXX seconds
```

**App runs at**: `http://localhost:8081`

---

## 📮 Postman Collection Setup

### Import the Collection
1. Open Postman
2. Click **Import** → **Upload Files**
3. Select: `RoleAuth-Postman-Collection.json`
4. Collection loaded! ✓

---

## 🔐 How to Login and Get JWT Token

### Step 1: Register a User (First Time Only)

**Request**: `1. PUBLIC - Register User` → `Register as CUSTOMER`

```json
{
  "username": "alice",
  "password": "password123",
  "email": "alice@example.com",
  "role": "CUSTOMER"
}
```

**Response**: `200 OK` "Registered"

---

### Step 2: Login to Get JWT Token

**Request**: `2. PUBLIC - Login & Get JWT Token` → `Login as CUSTOMER (alice)`

```json
{
  "username": "alice",
  "password": "password123",
  "role": "CUSTOMER"
}
```

**Response**: 
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbGljZSIsInVzZXJJZCI6MSwioleVJvbGUiOiJDVVNUT01FUiIsImlhdCI6MTcwNzU2MTYwMCwiZXhwIjoxNzA3NjQ4MDAwfQ.aBc123XYZ..."
}
```

✅ **Token automatically saved** to Postman variable `{{customerToken}}`

---

## 🔍 How to Verify JWT Token

### Option 1: Using Postman (Easiest)

1. Go to folder: **7. JWT VERIFICATION - Decode Token**
2. Request: **Verify JWT Token (Test Endpoint)**
3. Send the request
4. See decoded token info in response!

**Response shows:**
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

---

### Option 2: Using JWT.io (Online Tool)

1. Go to https://jwt.io
2. Copy your token into "Encoded" field
3. It automatically decodes in "Decoded" section
4. Scroll to verify signature (paste secret if needed)

**Secret key in this project:**
```
ChangeThisSecretAtLeast32CharsLongForDev1234
```

---

### Option 3: What the Token Contains

Every JWT has 3 parts: `Header.Payload.Signature`

**Payload (decoded) contains:**
```json
{
  "sub": "alice",           // Username
  "userId": 1,              // User ID
  "role": "CUSTOMER",       // User's role
  "iat": 1707561600,        // Issued timestamp
  "exp": 1707648000         // Expires timestamp
}
```

**Timeline**: Token valid for **24 hours** from login

---

## 📝 CRUD Operations

### 1. Get Your Profile
- **Folder**: `4. CRUD - Get User Profile`
- **Request**: `Get Current User Profile`
- **Header**: Authorization: Bearer {{customerToken}}
- **Response**: Your user info (id, username, email, role)

---

### 2. Update Your Profile
- **Folder**: `5. CRUD - Update User`
- **Request**: `Update Own Profile`
- **Header**: Authorization: Bearer {{customerToken}}
- **Body**:
```json
{
  "email": "alice.new@example.com",
  "password": "newpassword123"
}
```

---

### 3. Delete Your Account
- **Folder**: `6. CRUD - Delete User`
- **Request**: `Delete Own Account`
- **Header**: Authorization: Bearer {{customerToken}}
- **Response**: "Account deleted successfully"

---

## 👨‍💼 Admin Operations (ADMIN Only)

### Login as Admin First
1. Go to: `2. PUBLIC - Login & Get JWT Token`
2. Request: `Login as ADMIN (admin)`
3. Default credentials: `admin` / `admin`
4. Token saved to `{{adminToken}}`

---

### Admin CRUD Operations

#### View All Users
- **Folder**: `4. CRUD - Get User Profile`
- **Request**: `Get All Users (ADMIN Only)`
- **Returns**: List of all users in system

---

#### View Specific User
- **Folder**: `4. CRUD - Get User Profile`
- **Request**: `Get User by ID (ADMIN Only)`
- **URL**: `/api/admin/user/1`
- **Returns**: User details

---

#### Update Any User
- **Folder**: `5. CRUD - Update User`
- **Request**: `Update User by ID (ADMIN Only)`
- **URL**: `/api/admin/user/{id}`
- **Body**:
```json
{
  "username": "alice",
  "email": "alice.new@example.com",
  "password": "newpass123",
  "role": "CUSTOMER"
}
```

---

#### Delete Any User
- **Folder**: `6. CRUD - Delete User`
- **Request**: `Delete User by ID (ADMIN Only)`
- **URL**: `/api/admin/user/{id}`

---

#### Create New Admin
- **Folder**: `3. ADMIN - Create New Admin`
- **Request**: `Create New Admin User`
- **Body**:
```json
{
  "username": "admin2",
  "password": "admin2pass",
  "email": "admin2@example.com",
  "role": "ADMIN"
}
```

---

## ⚠️ Test Error Scenarios

Go to folder: **8. ERROR TESTS - Test Error Scenarios**

Includes tests for:
- ❌ Wrong password
- ❌ Wrong role
- ❌ Missing token
- ❌ Invalid token
- ❌ Permission denied
- ❌ User not found

---

## 🔐 Understanding JWT Login Process

```
┌─────────────────────────────────────────────┐
│        1. REGISTER USER                     │
├─────────────────────────────────────────────┤
│ POST /api/register                          │
│ {username, password, email, role}           │
│ ✓ Stored in database with hashed password  │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│        2. LOGIN & GET TOKEN                 │
├─────────────────────────────────────────────┤
│ POST /api/login                             │
│ {username, password, role}                  │
│ ✓ Password verified against hash            │
│ ✓ Role verified                             │
│ ✓ JWT token generated                       │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│    3. USE TOKEN IN REQUESTS                 │
├─────────────────────────────────────────────┤
│ Authorization: Bearer TOKEN                 │
│ ✓ Token signature verified                  │
│ ✓ Token expiration checked                  │
│ ✓ Claims extracted (role, userId, etc)     │
│ ✓ Request processed                         │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│    4. TOKEN EXPIRES (24 HOURS)              │
├─────────────────────────────────────────────┤
│ API returns: 401 Unauthorized               │
│ ✓ Must login again for new token            │
└─────────────────────────────────────────────┘
```

---

## 🧪 Testing Flow (Recommended Order)

1. ✅ **Register** as CUSTOMER
2. ✅ **Login** as CUSTOMER (get token)
3. ✅ **Verify Token** - see claims
4. ✅ **Get Profile** - see your info
5. ✅ **Update Profile** - change email/password
6. ✅ **Login as Admin** (get admin token)
7. ✅ **View All Users** - see system users
8. ✅ **Delete own account** - cleanup
9. ✅ **Test Errors** - try wrong token, wrong role, etc.

---

## 🛠️ Token Authorization Header Format

All protected endpoints require this header:

```
Authorization: Bearer {your_jwt_token}
```

**Example:**
```bash
curl -X GET http://localhost:8081/api/user/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9..."
```

---

## 🚨 If Token Doesn't Work

### Check 1: Token Copied Correctly?
- Copy entire token (no spaces before/after)
- In Postman, use `{{customerToken}}` variable

### Check 2: Token Expired?
- Default expiration: 24 hours
- Login again to get fresh token

### Check 3: Token Valid?
- Send to `/api/verify-token` to check
- Response shows `"valid": true/false`

### Check 4: Right Role?
- Check response from `/api/verify-token`
- Role must match endpoint requirements
- Admin endpoints need `"role": "ADMIN"`

---

## 📊 All Endpoints Summary

| Endpoint | Method | Token | Role | Purpose |
|----------|--------|-------|------|---------|
| `/api/register` | POST | ❌ | - | Register new user |
| `/api/login` | POST | ❌ | - | Get JWT token |
| `/api/verify-token` | POST | ❌ | - | Verify token claims |
| `/api/user/profile` | GET | ✅ | Any | Get your profile |
| `/api/user/profile` | PUT | ✅ | Any | Update your profile |
| `/api/user/profile` | DELETE | ✅ | Any | Delete your account |
| `/api/admin/users` | GET | ✅ | ADMIN | Get all users |
| `/api/admin/user/{id}` | GET | ✅ | ADMIN | Get user by ID |
| `/api/admin/user/{id}` | PUT | ✅ | ADMIN | Update user |
| `/api/admin/user/{id}` | DELETE | ✅ | ADMIN | Delete user |
| `/api/admin/create` | POST | ✅ | ADMIN | Create new admin |

---

## 🎯 Next Steps

1. Import Postman collection ✓
2. Run the requests in order ✓
3. Observe token in response ✓
4. Use token to access protected endpoints ✓
5. Review JWT-VERIFICATION-GUIDE.md for deep dive
6. Check PROJECT-IMPROVEMENTS.md for all changes

---

## ❓ Common Questions

**Q: Can I register as ADMIN?**
A: No. Use `/api/admin/create` endpoint (admin only)

**Q: How long is token valid?**
A: 24 hours from login

**Q: Can I refresh token without logging in?**
A: Not in this version. Login again for new token

**Q: Can customer see other users' data?**
A: No. Only ADMIN can view/manage other users

**Q: What if I forget my password?**
A: Admin can reset it via `/api/admin/user/{id}`

---

## 🔒 Security Reminders

✅ Change JWT secret in `application.yml` for production
✅ Use HTTPS in production (never HTTP)
✅ Keep tokens in httpOnly cookies (not localStorage)
✅ Don't share token with others
✅ Log out removes token from client side

---

## 📚 Documentation Files

- **RoleAuth-Postman-Collection.json** - Import in Postman
- **JWT-VERIFICATION-GUIDE.md** - Deep dive on JWT
- **PROJECT-IMPROVEMENTS.md** - All changes made
- **README.md** - Original project documentation

---

**You're all set!** 🎉 Import the Postman collection and start testing!
