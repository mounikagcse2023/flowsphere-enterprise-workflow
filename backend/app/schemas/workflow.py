
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class WorkflowRequestCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    request_type: str
    description: str = Field(min_length=5)


class WorkflowRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    request_type: str
    description: str
    status: str
    user_id: int
    created_at: datetime
    updated_at: datetime
