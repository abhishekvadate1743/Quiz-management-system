# Migration Guide: bcrypt to Argon2id

## Overview
This project has been migrated from bcrypt to Argon2id for password hashing. Argon2id is the winner of the Password Hashing Competition and is recommended by OWASP for password storage.

## Why Argon2id?

### Advantages over bcrypt:
- **Memory-hard algorithm**: Resistant to GPU and ASIC attacks
- **Configurable parameters**: Memory cost, time cost, and parallelism
- **Modern standard**: Winner of Password Hashing Competition (2015)
- **OWASP recommended**: Current best practice for password hashing
- **Better security**: Provides protection against side-channel attacks

## Changes Made

### 1. Dependencies Updated
**Before:**
```txt
passlib[bcrypt]==1.7.4
```

**After:**
```txt
argon2-cffi==23.1.0
```

### 2. Code Changes in `app/auth.py`

**Before:**
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

**After:**
```python
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

pwd_hasher = PasswordHasher()

def hash_password(password: str) -> str:
    return pwd_hasher.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        pwd_hasher.verify(hashed_password, plain_password)
        return True
    except VerifyMismatchError:
        return False
```

## Installation

### Uninstall old dependency:
```bash
pip uninstall passlib
```

### Install new dependency:
```bash
pip install argon2-cffi==23.1.0
```

Or install all dependencies:
```bash
pip install -r requirements.txt
```

## Important Notes for Existing Users

### ⚠️ Existing Passwords
If you have an existing database with bcrypt-hashed passwords, they will **NOT** work with the new Argon2 implementation. You have two options:

#### Option 1: Fresh Start (Recommended for Development)
Delete your existing database and start fresh:
```bash
# Backup if needed
cp quizzer.db quizzer.db.backup

# Delete database
rm quizzer.db

# Restart the application (database will be recreated)
python run.py
```

#### Option 2: Hybrid Approach (For Production)
If you need to maintain existing users, you can implement a hybrid approach:

```python
# app/auth.py - Hybrid implementation
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from passlib.context import CryptContext

pwd_hasher = PasswordHasher()
bcrypt_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Try Argon2 first
    try:
        pwd_hasher.verify(hashed_password, plain_password)
        return True
    except VerifyMismatchError:
        pass
    
    # Fallback to bcrypt for legacy passwords
    try:
        if bcrypt_context.verify(plain_password, hashed_password):
            # Optional: Rehash with Argon2 on successful login
            # update_user_password_hash(user_id, hash_password(plain_password))
            return True
    except:
        pass
    
    return False
```

**Note:** This requires keeping both `passlib[bcrypt]` and `argon2-cffi` installed temporarily.

## Testing

After migration, test the authentication flow:

1. **Register a new user**
   ```bash
   curl -X POST http://localhost:8000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "first_name": "Test",
       "last_name": "User",
       "email": "test@example.com",
       "phone_number": "+1234567890",
       "password": "Test@1234",
       "confirm_password": "Test@1234"
     }'
   ```

2. **Login with the new user**
   ```bash
   curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "Test@1234"
     }'
   ```

3. **Verify password hashing**
   Check the database to ensure passwords are hashed with Argon2:
   ```bash
   sqlite3 quizzer.db "SELECT email, substr(hashed_password, 1, 10) FROM users;"
   ```
   
   Argon2 hashes start with: `$argon2id$`
   bcrypt hashes start with: `$2b$`

## Argon2 Configuration

The default configuration uses secure defaults:
- **Time cost**: 2 iterations
- **Memory cost**: 102400 KiB (100 MiB)
- **Parallelism**: 8 threads
- **Hash length**: 16 bytes
- **Salt length**: 16 bytes

To customize (optional):
```python
from argon2 import PasswordHasher

pwd_hasher = PasswordHasher(
    time_cost=3,        # Number of iterations
    memory_cost=65536,  # Memory usage in KiB
    parallelism=4,      # Number of parallel threads
    hash_len=32,        # Length of the hash in bytes
    salt_len=16         # Length of the salt in bytes
)
```

## Security Comparison

| Feature | bcrypt | Argon2id |
|---------|--------|----------|
| Algorithm Type | Key derivation | Memory-hard KDF |
| GPU Resistance | Moderate | High |
| Memory Usage | Low | Configurable (High) |
| Parallelism | No | Yes |
| Side-channel Protection | Basic | Advanced |
| OWASP Recommendation | Acceptable | Preferred |
| Year Introduced | 1999 | 2015 |

## Troubleshooting

### Import Error
```
ModuleNotFoundError: No module named 'argon2'
```
**Solution:** Install argon2-cffi: `pip install argon2-cffi`

### Verification Fails
```
VerifyMismatchError
```
**Solution:** This is expected for old bcrypt passwords. Either reset the database or implement the hybrid approach.

### Performance Issues
If hashing is too slow, adjust the parameters:
```python
pwd_hasher = PasswordHasher(time_cost=2, memory_cost=65536)
```

## References
- [Argon2 RFC](https://datatracker.ietf.org/doc/html/rfc9106)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [argon2-cffi Documentation](https://argon2-cffi.readthedocs.io/)
