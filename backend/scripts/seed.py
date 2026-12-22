
from app.core.database import SessionLocal
from app.models import Role, Permission, RolePermission, User
from app.security import hash_password
from getpass import getpass


def seed_roles(db):
    roles = [
        ("Admin", "Full system access"),
        ("Manager", "Manages employees and operations"),
        ("Agent", "Manages assigned customers and leads"),
        ("Accountant", "Manages financial operations"),
        ("Viewer", "Read-only access"),
    ]

    for name, description in roles:
        existing_role = db.query(Role).filter(
            Role.name == name
        ).first()

        if not existing_role:
            new_role = Role(
                name=name,
                description=description
            )
            db.add(new_role)

    db.commit()
    
def seed_permissions(db):
    permissions = [
        ("users:read", "View employees"),
        ("users:create", "Create employees"),
        ("users:update", "Update employees"),
        ("users:delete", "Delete employees"),

        ("properties:read", "View properties"),
        ("properties:create", "Create properties"),
        ("properties:update", "Update properties"),
        ("properties:delete", "Delete properties"),

        ("leads:read", "View leads"),
        ("leads:create", "Create leads"),
        ("leads:update", "Update leads"),
        ("leads:delete", "Delete leads"),

        ("customers:read", "View customers"),
        ("customers:create", "Create customers"),
        ("customers:update", "Update customers"),
        ("customers:delete", "Delete customers"),
    ]

    for name, description in permissions:
        existing_permission = db.query(Permission).filter(
            Permission.name == name
        ).first()

        if not existing_permission:
            new_permission = Permission(
                name=name,
                description=description
            )
            db.add(new_permission)

    db.commit()
    
def seed_role_permissions(db):
    roles = db.query(Role).all()
    permissions = db.query(Permission).all()

    all_permissions = {
        permission.name: permission
        for permission in permissions
    }

    role_access = {
        "Admin": list(all_permissions.keys()),

        "Manager": [
            name for name in all_permissions
            if name != "users:delete"
        ],

        "Agent": [
            "properties:read",
            "leads:read",
            "leads:create",
            "leads:update",
            "customers:read",
            "customers:create",
            "customers:update",
        ],

        "Accountant": [
            "users:read",
            "properties:read",
            "customers:read",
        ],

        "Viewer": [
            "users:read",
            "properties:read",
            "leads:read",
            "customers:read",
        ],
    }

    for role in roles:
        allowed_permissions = role_access.get(role.name, [])

        for permission_name in allowed_permissions:
            permission = all_permissions.get(permission_name)

            if permission:
                existing = db.query(RolePermission).filter_by(
                    role_id=role.id,
                    permission_id=permission.id
                ).first()

                if not existing:
                    db.add(RolePermission(
                        role_id=role.id,
                        permission_id=permission.id
                    ))

    db.commit()

def seed_admin(db):
    print("\n--- Create Initial Admin Account ---")

    full_name = input("Enter admin full name: ").strip()
    email = input("Enter admin email: ").strip().lower()

    if not full_name or not email:
        raise ValueError("Name and email cannot be empty.")

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        print("This user already exists. Skipping admin creation.")
        return

    password = getpass("Enter admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if len(password) < 12:
        raise ValueError("Password must be at least 12 characters.")

    if password != confirm_password:
        raise ValueError("Passwords do not match.")

    admin_role = db.query(Role).filter(
        Role.name == "Admin"
    ).first()

    if not admin_role:
        raise ValueError("Admin role was not found. Seed roles first.")

    new_admin = User(
        full_name=full_name,
        email=email,
        hashed_password=hash_password(password),
        role_id=admin_role.id,
        is_active=True
    )

    db.add(new_admin)
    db.commit()

    print("Initial Admin account created successfully!")


def main():
    db = SessionLocal()

    try:
        seed_roles(db)
        print("Roles seeded successfully!")

        seed_permissions(db)
        print("Permissions seeded successfully!")

        seed_role_permissions(db)
        print("Role permissions assigned successfully!")

        seed_admin(db)

    finally:
        db.close()


if __name__ == "__main__":
    main()