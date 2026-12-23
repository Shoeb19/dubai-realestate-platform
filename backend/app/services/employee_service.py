
from sqlalchemy.orm import Session

from app.models import User, Role
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.security import hash_password


# Create a new employee
def create_employee(
    db: Session,
    employee_data: EmployeeCreate
):
    existing_user = db.query(User).filter(
        User.email == employee_data.email
    ).first()

    if existing_user:
        return None

    role = db.query(Role).filter(
        Role.id == employee_data.role_id
    ).first()

    if role is None:
        return None

    new_employee = User(
        full_name=employee_data.full_name,
        email=str(employee_data.email).lower(),
        hashed_password=hash_password(employee_data.password),
        role_id=employee_data.role_id,
        is_active=True
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)

    return new_employee


# Get all employees
def get_all_employees(db: Session):
    return db.query(User).all()


# Get one employee by ID
def get_employee_by_id(
    db: Session,
    employee_id: int
):
    return db.query(User).filter(
        User.id == employee_id
    ).first()


# Update employee details
def update_employee(
    db: Session,
    employee: User,
    employee_data: EmployeeUpdate
):
    update_data = employee_data.model_dump(
        exclude_unset=True
    )

    if "email" in update_data:
        email = str(update_data["email"]).lower()

        existing_user = db.query(User).filter(
            User.email == email,
            User.id != employee.id
        ).first()

        if existing_user:
            return None

        update_data["email"] = email

    if "role_id" in update_data:
        role = db.query(Role).filter(
            Role.id == update_data["role_id"]
        ).first()

        if role is None:
            return None

    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    return employee
