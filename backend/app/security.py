
import hashlib
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.core.config import settings


ALGORITHM = "HS256"


# Password hashing setup using Argon2
password_hash = PasswordHash.recommended()


# Hash password before storing it
def hash_password(password: str) -> str:
    return password_hash.hash(password)


# Verify password during login
def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )


# Generate access token
def create_access_token(user_email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_MINUTES
    )

    payload = {
        "sub": user_email,
        "type": "access",
        "exp": expire,
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=ALGORITHM
    )

    return token


# Generate refresh token
def create_refresh_token(user_email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(
        days=settings.REFRESH_TOKEN_DAYS
    )

    payload = {
        "sub": user_email,
        "type": "refresh",
        "exp": expire,
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=ALGORITHM
    )

    return token


# Verify JWT token and optionally check token type
def verify_token(
    token: str,
    expected_type: str = None
):
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[ALGORITHM]
        )

        print("JWT signature and expiry: VALID")
        print("JWT type:", payload.get("type"))

        if expected_type is not None:
            if payload.get("type") != expected_type:
                print("ERROR: Token type mismatch")
                return None

        if not payload.get("sub"):
            print("ERROR: Token subject missing")
            return None

        return payload

    except jwt.ExpiredSignatureError:
        print("ERROR: JWT has expired")
        return None

    except jwt.InvalidSignatureError:
        print("ERROR: JWT signature does not match")
        return None

    except jwt.InvalidTokenError as error:
        print("ERROR: Invalid JWT:", type(error).__name__)
        return None


# Hash refresh token before storing it
def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()
