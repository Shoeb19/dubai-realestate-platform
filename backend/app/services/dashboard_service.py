
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User
from app.models.property import Property
from app.models.lead import Lead
from app.models.customer import Customer


def get_dashboard_statistics(db: Session):

    # ==============================
    # EMPLOYEE STATISTICS
    # ==============================

    total_employees = db.query(User).count()

    active_employees = (
        db.query(User)
        .filter(User.is_active.is_(True))
        .count()
    )

    inactive_employees = (
        db.query(User)
        .filter(User.is_active.is_(False))
        .count()
    )

    # ==============================
    # PROPERTY STATISTICS
    # ==============================

    total_properties = db.query(Property).count()

    available_properties = (
        db.query(Property)
        .filter(func.lower(Property.status) == "available")
        .count()
    )

    property_status = (
        db.query(
            Property.status,
            func.count(Property.id)
        )
        .group_by(Property.status)
        .all()
    )

    property_listing_types = (
        db.query(
            Property.listing_type,
            func.count(Property.id)
        )
        .group_by(Property.listing_type)
        .all()
    )

    # ==============================
    # LEAD STATISTICS
    # ==============================

    total_leads = db.query(Lead).count()

    converted_leads = (
        db.query(Lead)
        .filter(func.lower(Lead.status) == "converted")
        .count()
    )

    lead_status = (
        db.query(
            Lead.status,
            func.count(Lead.id)
        )
        .group_by(Lead.status)
        .all()
    )

    lead_sources = (
        db.query(
            Lead.source,
            func.count(Lead.id)
        )
        .group_by(Lead.source)
        .all()
    )

    conversion_rate = (
        round((converted_leads / total_leads) * 100, 2)
        if total_leads > 0
        else 0
    )

    # ==============================
    # CUSTOMER STATISTICS
    # ==============================

    total_customers = db.query(Customer).count()

    active_customers = (
        db.query(Customer)
        .filter(func.lower(Customer.status) == "active")
        .count()
    )

    customer_types = (
        db.query(
            Customer.customer_type,
            func.count(Customer.id)
        )
        .group_by(Customer.customer_type)
        .all()
    )

    # ==============================
    # DASHBOARD RESPONSE
    # ==============================

    return {
        "employees": {
            "total": total_employees,
            "active": active_employees,
            "inactive": inactive_employees,
        },

        "properties": {
            "total": total_properties,
            "available": available_properties,
            "by_status": [
                {
                    "status": status,
                    "count": count
                }
                for status, count in property_status
            ],
            "by_listing_type": [
                {
                    "listing_type": listing_type,
                    "count": count
                }
                for listing_type, count in property_listing_types
            ],
        },

        "leads": {
            "total": total_leads,
            "converted": converted_leads,
            "conversion_rate": conversion_rate,
            "by_status": [
                {
                    "status": status,
                    "count": count
                }
                for status, count in lead_status
            ],
            "by_source": [
                {
                    "source": source,
                    "count": count
                }
                for source, count in lead_sources
            ],
        },

        "customers": {
            "total": total_customers,
            "active": active_customers,
            "by_type": [
                {
                    "customer_type": customer_type,
                    "count": count
                }
                for customer_type, count in customer_types
            ],
        },
    }
