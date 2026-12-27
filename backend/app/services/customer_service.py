
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


def can_access_all_customers(current_user) -> bool:
    return current_user.role.name in [
        "Admin",
        "Manager",
        "Accountant",
        "Viewer"
    ]


# CREATE CUSTOMER
def create_customer(
    db: Session,
    customer_data: CustomerCreate,
    current_user
):
    customer_values = customer_data.model_dump()

    # Agents can only create customers assigned to themselves.
    if current_user.role.name == "Agent":
        customer_values["assigned_agent_id"] = current_user.id

    new_customer = Customer(**customer_values)

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return new_customer


# BUILD CUSTOMER QUERY WITH ACCESS CONTROL AND FILTERS
def build_customer_query(
    db: Session,
    current_user,
    search: str = None,
    customer_type: str = None,
    status: str = None
):
    query = db.query(Customer)

    # ROW-LEVEL SECURITY
    if not can_access_all_customers(current_user):
        query = query.filter(
            Customer.assigned_agent_id == current_user.id
        )

    # SEARCH BY NAME, EMAIL OR PHONE
    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Customer.full_name.ilike(search_term),
                Customer.email.ilike(search_term),
                Customer.phone.ilike(search_term)
            )
        )

    # FILTER BY CUSTOMER TYPE
    if customer_type:
        query = query.filter(
            Customer.customer_type == customer_type
        )

    # FILTER BY STATUS
    if status:
        query = query.filter(
            Customer.status == status
        )

    return query


# GET ALL CUSTOMERS WITH SEARCH, FILTERS AND PAGINATION
def get_all_customers(
    db: Session,
    current_user,
    search: str = None,
    customer_type: str = None,
    status: str = None,
    page: int = 1,
    page_size: int = 10,
    sort_by: str = "newest"
):
    query = build_customer_query(
        db,
        current_user,
        search,
        customer_type,
        status
    )

    total = query.count()

    # SORTING
    if sort_by == "oldest":
        query = query.order_by(Customer.id.asc())
    else:
        query = query.order_by(Customer.id.desc())

    # PAGINATION
    customers = query.offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    return {
        "items": customers,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size
    }


# EXPORT CUSTOMERS TO CSV
def export_customers(
    db: Session,
    current_user,
    search: str = None,
    customer_type: str = None,
    status: str = None,
    sort_by: str = "newest"
):
    query = build_customer_query(
        db,
        current_user,
        search,
        customer_type,
        status
    )

    if sort_by == "oldest":
        query = query.order_by(Customer.id.asc())
    else:
        query = query.order_by(Customer.id.desc())

    # Export all matching records without pagination.
    return query.all()


# GET CUSTOMER BY ID
def get_customer_by_id(
    db: Session,
    customer_id: int,
    current_user=None
):
    query = db.query(Customer).filter(
        Customer.id == customer_id
    )

    if (
        current_user is not None
        and not can_access_all_customers(current_user)
    ):
        query = query.filter(
            Customer.assigned_agent_id == current_user.id
        )

    return query.first()


# UPDATE CUSTOMER
def update_customer(
    db: Session,
    customer_id: int,
    customer_data: CustomerUpdate,
    current_user=None
):
    customer = get_customer_by_id(
        db,
        customer_id,
        current_user
    )

    if customer is None:
        return None

    update_data = customer_data.model_dump(exclude_unset=True)

    # Agents cannot transfer customers to another agent.
    if current_user is not None and current_user.role.name == "Agent":
        update_data.pop("assigned_agent_id", None)

    for field, value in update_data.items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)

    return customer


# DELETE CUSTOMER
def delete_customer(
    db: Session,
    customer_id: int,
    current_user=None
):
    customer = get_customer_by_id(
        db,
        customer_id,
        current_user
    )

    if customer is None:
        return None

    db.delete(customer)
    db.commit()

    return customer
