from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, UserProfile
from app.schemas import ProfileOut, ProfileUpdate

router = APIRouter(tags=["profile"])


def _get_profile_or_404(db: Session, user_id: int) -> UserProfile:
    profile = db.scalar(select(UserProfile).where(UserProfile.user_id == user_id))
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return profile


@router.get(
    "/profile",
    response_model=ProfileOut,
    responses={
        401: {"description": "Missing or invalid token"},
        404: {"description": "Profile not found"},
    },
)
def get_profile(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    return _get_profile_or_404(db, current_user.id)


@router.put(
    "/profile",
    response_model=ProfileOut,
    responses={
        400: {"description": "Validation failed"},
        401: {"description": "Unauthorized"},
        404: {"description": "Profile not found"},
    },
)
def update_profile(
    payload: ProfileUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
):
    profile = _get_profile_or_404(db, current_user.id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile
