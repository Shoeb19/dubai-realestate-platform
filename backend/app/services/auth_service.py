def authenticate_user(email: str, password: str):

    if email == "admin@demo.ae" and password == "Admin@123":
        return {
            "email": email,
            "role": "admin",
            "is_active": True
        }

    return None