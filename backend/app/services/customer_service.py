
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


# Create customer
def create_customer(db: Session, customer_data: CustomerCreate):

    new_customer = Customer(**customer_data.model_dump())

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return new_customer


# Get all customers
def get_all_customers(db: Session):

    return db.query(Customer).all()


# Get customer by ID
def get_customer_by_id(db: Session, customer_id: int):

    return db.query(Customer).filter(
        Customer.id == customer_id
    ).first()


# Update customer
def update_customer(
    db: Session,
    customer_id: int,
    customer_data: CustomerUpdate
):

    customer = get_customer_by_id(db, customer_id)

    if customer is None:
        return None

    update_data = customer_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)

    return customer


# Delete customer
def delete_customer(db: Session, customer_id: int):

    customer = get_customer_by_id(db, customer_id)

    if customer is None:
        return None

    db.delete(customer)
    db.commit()

    return customer
