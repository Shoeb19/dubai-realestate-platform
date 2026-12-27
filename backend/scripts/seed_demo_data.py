
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import random
from decimal import Decimal

from faker import Faker

from app.core.database import SessionLocal
from app.models.customer import Customer
from app.models.property import Property
from app.models.user import User
from app.models.role import Role


fake = Faker()
random.seed(42)

TARGET_CUSTOMERS = 60
TARGET_PROPERTIES = 80

DUBAI_COMMUNITIES = [
    "Dubai Marina",
    "Downtown Dubai",
    "Business Bay",
    "Jumeirah Village Circle",
    "Palm Jumeirah",
    "Arabian Ranches",
    "Dubai Hills Estate",
    "Jumeirah Lake Towers",
    "Al Barsha",
    "Dubai Silicon Oasis",
]

PROPERTY_TYPES = [
    "Apartment",
    "Villa",
    "Townhouse",
    "Penthouse",
    "Studio",
]

LISTING_TYPES = ["Sale", "Rent"]


def get_active_agents(db):
    return (
        db.query(User)
        .join(Role)
        .filter(
            Role.name == "Agent",
            User.is_active.is_(True)
        )
        .all()
    )


def seed_customers(db, agents):
    existing_count = db.query(Customer).count()
    remaining = max(0, TARGET_CUSTOMERS - existing_count)

    print(f"Existing customers: {existing_count}")
    print(f"Customers to generate: {remaining}")

    for _ in range(remaining):
        agent = random.choice(agents)

        customer = Customer(
            full_name=fake.name(),
            email=fake.unique.email(),
            phone=fake.numerify("+9715########"),
            customer_type=random.choice(
                ["Buyer", "Seller", "Investor", "Tenant"]
            ),
            status=random.choice(
                ["Active", "Inactive", "Prospect"]
            ),
            address=fake.street_address(),
            city="Dubai",
            country="UAE",
            notes=fake.sentence(),
            assigned_agent_id=agent.id,
        )

        db.add(customer)

    db.commit()
    print("Customer seeding completed.")


def seed_properties(db, agents):
    existing_count = db.query(Property).count()
    remaining = max(0, TARGET_PROPERTIES - existing_count)

    print(f"Existing properties: {existing_count}")
    print(f"Properties to generate: {remaining}")

    for _ in range(remaining):
        agent = random.choice(agents)
        listing_type = random.choice(LISTING_TYPES)

        property_type = random.choice(PROPERTY_TYPES)

        if listing_type == "Sale":
            price = random.randint(500000, 15000000)
        else:
            price = random.randint(35000, 500000)

        property = Property(
            title=f"{property_type} in {random.choice(DUBAI_COMMUNITIES)}",
            description=fake.paragraph(),
            property_type=property_type,
            listing_type=listing_type,
            price=Decimal(price),
            currency="AED",
            bedrooms=random.randint(0, 6),
            bathrooms=random.randint(1, 6),
            area_sqft=Decimal(
                random.randint(400, 6000)
            ),
            address=fake.street_address(),
            city="Dubai",
            community=random.choice(DUBAI_COMMUNITIES),
            status=random.choice(
                ["Available", "Available", "Reserved"]
            ),
            assigned_agent_id=agent.id,
        )

        db.add(property)

    db.commit()
    print("Property seeding completed.")


def main():
    db = SessionLocal()

    try:
        agents = get_active_agents(db)

        if not agents:
            raise ValueError(
                "No active Agent users found. "
                "Create an active Agent before seeding."
            )

        seed_customers(db, agents)
        seed_properties(db, agents)

        print("\nDemo data generation completed!")

        print(
            "Total customers:",
            db.query(Customer).count()
        )

        print(
            "Total properties:",
            db.query(Property).count()
        )

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
