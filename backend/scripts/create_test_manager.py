
from getpass import getpass

from app.core.database import SessionLocal
from app.models import User, Role
from app.security import hash_password


db = SessionLocal()

try:
    manager_role = db.query(Role).filter(
        Role.name == "Manager"
    ).first()

    if manager_role is None:
        print("Manager role not found.")
    else:
        full_name = input("Enter manager name: ")
        email = input("Enter manager email: ").strip().lower()
        password = getpass("Enter manager password: ")

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("This email already exists.")
        else:
            manager = User(
                full_name=full_name,
                email=email,
                hashed_password=hash_password(password),
                role_id=manager_role.id,
                is_active=True
            )

            db.add(manager)
            db.commit()

            print("Manager test account created successfully!")

finally:
    db.close()
