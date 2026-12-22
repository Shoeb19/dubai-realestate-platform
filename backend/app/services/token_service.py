
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import RefreshToken, User
from app.security import hash_refresh_token, verify_token


# Save refresh token in the database
def store_refresh_token(
    db: Session,
    user: User,
    token: str
):
    payload = verify_token(token)

    if not payload or payload.get("type") != "refresh":
        raise ValueError("Invalid refresh token")

    token_hash = hash_refresh_token(token)

    expires_at = datetime.fromtimestamp(
        payload["exp"],
        tz=timezone.utc
    )

    refresh_token = RefreshToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expires_at,
        is_revoked=False
    )

    db.add(refresh_token)
    db.commit()

    return refresh_token


# Find and validate refresh token in the database
def get_valid_refresh_token(
    db: Session,
    token: str
):
    payload = verify_token(token)

    if not payload or payload.get("type") != "refresh":
        return None

    token_hash = hash_refresh_token(token)

    stored_token = db.query(RefreshToken).filter(
        RefreshToken.token_hash == token_hash,
        RefreshToken.is_revoked == False
    ).first()

    if not stored_token:
        return None

    if stored_token.expires_at <= datetime.now(timezone.utc):
        return None

    return stored_token


# Revoke a refresh token
def revoke_refresh_token(
    db: Session,
    stored_token: RefreshToken
):
    stored_token.is_revoked = True
    db.commit()
