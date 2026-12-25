from getpass import getpass

from app.core.database import SessionLocal
from app.models import User
from app.security import hash_password


db = SessionLocal()

try:
    email = input("Enter Manager email: ").strip().lower()

    user = db.query(User).filter(
        User.email == email,
        User.role.has(name="Manager")
    ).first()

    if user is None:
        print("Manager account not found.")
    else:
        new_password = getpass("Enter new password: ")

        user.hashed_password = hash_password(new_password)

        db.commit()

        print("Manager password reset successfully!")

finally:
    db.close()