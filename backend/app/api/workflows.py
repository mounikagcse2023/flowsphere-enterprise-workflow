
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models import WorkflowRequest, User
from app.schemas.workflow import (
    WorkflowRequestCreate,
    WorkflowRequestResponse
)

router = APIRouter()


# Submit a new workflow request
@router.post(
    "/",
    response_model=WorkflowRequestResponse,
    status_code=status.HTTP_201_CREATED
)
def create_request(
    request_data: WorkflowRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    allowed_types = ["leave", "reimbursement", "equipment"]

    if request_data.request_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request type"
        )

    new_request = WorkflowRequest(
        title=request_data.title,
        request_type=request_data.request_type,
        description=request_data.description,
        user_id=current_user.id
    )

    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return new_request


# View only the logged-in user's requests
@router.get(
    "/my-requests",
    response_model=list[WorkflowRequestResponse]
)
def get_my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    requests = db.query(WorkflowRequest).filter(
        WorkflowRequest.user_id == current_user.id
    ).order_by(
        WorkflowRequest.created_at.desc()
    ).all()

    return requests
