
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.customer_interaction import CustomerInteraction
from app.schemas.customer_interaction import CustomerInteractionCreate


def create_customer_interaction(
    db: Session,
    interaction_data: CustomerInteractionCreate,
    current_user
):
    # Check whether the customer exists
    customer = db.query(Customer).filter(
        Customer.id == interaction_data.customer_id
    ).first()

    if customer is None:
        return None

    # Agents can only add interactions to their own customers
    if current_user.role.name == "Agent":
        if customer.assigned_agent_id != current_user.id:
            return None

    # Prepare interaction data
    interaction_values = interaction_data.model_dump(
        exclude_unset=True
    )

    # The logged-in employee is the creator
    interaction_values["created_by_id"] = current_user.id

    new_interaction = CustomerInteraction(
        **interaction_values
    )

    db.add(new_interaction)
    db.commit()
    db.refresh(new_interaction)

    return new_interaction


def get_customer_interactions(
    db: Session,
    customer_id: int,
    current_user
):
    # Check customer existence and access
    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if customer is None:
        return None

    if current_user.role.name == "Agent":
        if customer.assigned_agent_id != current_user.id:
            return None

    return (
        db.query(CustomerInteraction)
        .filter(
            CustomerInteraction.customer_id == customer_id
        )
        .order_by(
            CustomerInteraction.interaction_date.desc()
        )
        .all()
    )
