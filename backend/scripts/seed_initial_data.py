
from app.core.database import SessionLocal
from app.models import Department, Role


def seed_initial_data():
    db = SessionLocal()

    roles = [
        ("Admin", "Platform administrator"),
        ("Manager", "Approves employee requests"),
        ("Employee", "Submits workflow requests"),
    ]

    departments = [
        ("IT", "Information Technology"),
        ("HR", "Human Resources"),
        ("Finance", "Finance Department"),
        ("Operations", "Operations Department"),
    ]

    try:
        # Insert roles that do not already exist
        for name, description in roles:
            existing = db.query(Role).filter(
                Role.name == name
            ).first()

            if not existing:
                db.add(Role(name=name, description=description))

        # Insert departments that do not already exist
        for name, description in departments:
            existing = db.query(Department).filter(
                Department.name == name
            ).first()

            if not existing:
                db.add(
                    Department(name=name, description=description)
                )

        db.commit()
        print("Initial roles and departments created successfully!")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_initial_data()
