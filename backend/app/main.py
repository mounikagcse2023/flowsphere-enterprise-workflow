
from fastapi import FastAPI

from app.api import auth
from app.api import workflows
from app.api import approvals
from app.api import notifications
from app.api import audit_logs
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Enterprise Workflow Automation Platform",
    description="Secure workflow and approval management system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Enterprise Workflow Automation API is running"
    }


app.include_router(
    auth.router,
    prefix="/api/auth",
    tags=["Authentication"]
)

app.include_router(
    workflows.router,
    prefix="/api/workflows",
    tags=["Workflow Requests"]
)

app.include_router(
    approvals.router,
    prefix="/api/approvals",
    tags=["Manager Approvals"]
)

app.include_router(
    notifications.router,
    prefix="/api/notifications",
    tags=["Notifications"]
)

app.include_router(
    audit_logs.router,
    prefix="/api/audit-logs",
    tags=["Audit Logs"]
)
