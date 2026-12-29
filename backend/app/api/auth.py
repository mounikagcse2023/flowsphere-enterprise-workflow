
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_user
from app.core.dependencies import require_roles

from app.core.dependencies import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.models import User, Department, Role
from app.schemas.user import UserCreate, UserResponse


router = APIRouter()


# ==========================================
# 1. USER REGISTRATION
# ==========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    # Check whether email already exists
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    # Check whether department exists and is active
    department = db.query(Department).filter(
        Department.id == user_data.department_id,
        Department.is_active.is_(True)
    ).first()

    if not department:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or inactive department"
        )

    # Find Employee role
    employee_role = db.query(Role).filter(
        Role.name == "Employee"
    ).first()

    if not employee_role:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Employee role is not configured"
        )

    # Hash the password
    hashed_password = hash_password(user_data.password)

    # Create user
    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hashed_password,
        department_id=department.id,
        role_id=employee_role.id
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register user"
        )

    return new_user


# ==========================================
# 2. USER LOGIN
# ==========================================

@router.post("/login")
def login_user(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    # Find user using email
    user = db.query(User).filter(
        User.email == form_data.username
    ).first()

    # Verify email and password
    if not user or not verify_password(
        form_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Check whether account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    # Generate JWT access token
    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    # Return access token
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

# Protected endpoint - Get logged-in user

@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# Employee-only endpoint

@router.get("/employee-dashboard")
def employee_dashboard(
    current_user: User = Depends(require_roles("Employee"))
):
    return {
        "message": "Welcome to Employee Dashboard",
        "user": current_user.full_name,
        "role": current_user.role.name
    }


# Manager-only endpoint

@router.get("/manager-dashboard")
def manager_dashboard(
    current_user: User = Depends(require_roles("Manager"))
):
    return {
        "message": "Welcome to Manager Dashboard",
        "user": current_user.full_name,
        "role": current_user.role.name
    }


# Admin-only endpoint

@router.get("/admin-dashboard")
def admin_dashboard(
    current_user: User = Depends(require_roles("Admin"))
):
    return {
        "message": "Welcome to Admin Dashboard",
        "user": current_user.full_name,
        "role": current_user.role.name
    }
