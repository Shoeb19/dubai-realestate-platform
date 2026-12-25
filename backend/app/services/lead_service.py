
from sqlalchemy.orm import Session

from app.models.lead import Lead
from app.schemas.lead import LeadCreate, LeadUpdate


def create_lead(db: Session, lead_data: LeadCreate):

    new_lead = Lead(**lead_data.model_dump())

    db.add(new_lead)
    db.commit()
    db.refresh(new_lead)

    return new_lead


def get_all_leads(db: Session):

    return db.query(Lead).all()


def get_lead_by_id(db: Session, lead_id: int):

    return db.query(Lead).filter(
        Lead.id == lead_id
    ).first()


def update_lead(
    db: Session,
    lead_id: int,
    lead_data: LeadUpdate
):

    lead = get_lead_by_id(db, lead_id)

    if lead is None:
        return None

    update_data = lead_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(lead, field, value)

    db.commit()
    db.refresh(lead)

    return lead


def delete_lead(db: Session, lead_id: int):

    lead = get_lead_by_id(db, lead_id)

    if lead is None:
        return None

    db.delete(lead)
    db.commit()

    return lead
