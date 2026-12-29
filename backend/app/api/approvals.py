
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_roles
from app.models import (
    WorkflowRequest,
    Approval,
    User,
    Notification,
    AuditLog
)
from app.schemas.workflow import WorkflowRequestResponse
from app.schemas.approval import ApprovalDecision

router = APIRouter()


# View pending requests in the manager's department
@router.get(
    "/pending",
    response_model=list[WorkflowRequestResponse]
)
def get_pending_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Manager"))
):
    requests = db.query(WorkflowRequest).join(
        User, WorkflowRequest.user_id == User.id
    ).filter(
        WorkflowRequest.status == "pending",
        User.department_id == current_user.department_id
    ).order_by(
        WorkflowRequest.created_at.asc()
    ).all()

    return requests


# Approve or reject a workflow request
@router.patch("/{request_id}/decision")
def make_decision(
    request_id: int,
    decision_data: ApprovalDecision,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Manager"))
):
    decision = decision_data.decision.lower()

    if decision not in ["approved", "rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Decision must be approved or rejected"
        )

    request = db.query(WorkflowRequest).join(
        User, WorkflowRequest.user_id == User.id
    ).filter(
        WorkflowRequest.id == request_id,
        User.department_id == current_user.department_id
    ).first()

    if not request:
        raise HTTPException(
            status_code=404,
            detail="Workflow request not found"
        )

    if request.user_id == current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot approve your own request"
        )

    if request.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This request has already been processed"
        )

    # Create approval record
    approval = Approval(
        request_id=request.id,
        approver_id=current_user.id,
        step_number=1,
        status=decision,
        comments=decision_data.comments,
        acted_at=datetime.now(timezone.utc)
    )

    # Update workflow status
    request.status = decision

    # Notify the employee
    notification = Notification(
        user_id=request.user_id,
        request_id=request.id,
        title=f"Request {decision}",
        message=f"Your request '{request.title}' has been {decision}.",
        notification_type="workflow_update"
    )

    # Record manager action
    audit_log = AuditLog(
        user_id=current_user.id,
        action=f"request_{decision}",
        entity_type="workflow_request",
        entity_id=request.id,
        details=f"Manager {current_user.email} {decision} the request.",
        ip_address=None
    )

    db.add(approval)
    db.add(notification)
    db.add(audit_log)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to process approval decision"
        )

    return {
        "message": f"Request {decision} successfully",
        "request_id": request.id,
        "status": request.status
    }
