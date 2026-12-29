from pydantic import BaseModel, Field


class ApprovalDecision(BaseModel):
    decision: str
    comments: str | None = Field(default=None, max_length=500)