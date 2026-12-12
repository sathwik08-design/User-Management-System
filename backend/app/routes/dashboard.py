from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import UserOut

router = APIRouter(tags=["dashboard"])


@router.get(
    "/dashboard",
    response_model=UserOut,
    responses={401: {"description": "Missing or invalid token"}},
)
def dashboard(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    return db.scalars(
        select(User).options(joinedload(User.profile)).where(User.id == current_user.id)
    ).unique().one()
