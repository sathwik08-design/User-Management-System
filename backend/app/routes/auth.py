import shutil
import uuid
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, UserProfile
from app.schemas import (
    LoginRequest,
    RegisterForm,
    Token,
    UserOut,
    assert_profile_photo_type,
    format_errors,
)
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(tags=["auth"])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


@router.post(
    "/register",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    responses={
        400: {"description": "Validation failed"},
        409: {"description": "Duplicate email or username"},
        500: {"description": "Server or database error"},
    },
)
def register(
    form: Annotated[RegisterForm, Form()],
    profile_photo: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
):
    email_taken = db.scalar(select(User.id).where(User.email == form.email)) is not None
    username_taken = db.scalar(select(User.id).where(User.username == form.username)) is not None
    if email_taken or username_taken:
        if email_taken and username_taken:
            detail = "Email and username already exist"
        elif email_taken:
            detail = "Email already exists"
        else:
            detail = "Username already exists"
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=detail)

    photo_path = _save_profile_photo(profile_photo)
    user = User(
        email=form.email,
        username=form.username,
        password_hash=hash_password(form.password),
    )
    user.profile = UserProfile(
        full_name=form.full_name,
        date_of_birth=form.date_of_birth,
        gender=form.gender,
        phone=form.phone,
        address=form.address,
        highest_qualification=form.highest_qualification,
        university=form.university,
        graduation_year=form.graduation_year,
        job_title=form.job_title,
        company_name=form.company_name,
        experience_years=form.experience_years,
        profile_photo_path=photo_path,
    )
    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        db.refresh(user.profile)
    except IntegrityError:
        db.rollback()
        _delete_profile_photo(photo_path)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or username already exists",
        ) from None
    except SQLAlchemyError:
        db.rollback()
        _delete_profile_photo(photo_path)
        raise
    return user


def _save_profile_photo(profile_photo: UploadFile | None) -> str | None:
    if profile_photo is None or not profile_photo.filename:
        return None
    try:
        assert_profile_photo_type(profile_photo.filename)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=format_errors([{"field": "profile_photo", "message": str(exc)}]),
        ) from exc

    suffix = Path(profile_photo.filename).suffix.lower()
    filename = f"{uuid.uuid4().hex}{suffix}"
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    destination = UPLOAD_DIR / filename
    try:
        with destination.open("wb") as output:
            shutil.copyfileobj(profile_photo.file, output)
    except OSError:
        if destination.exists():
            destination.unlink()
        raise
    return f"uploads/{filename}"


def _delete_profile_photo(photo_path: str | None) -> None:
    if not photo_path:
        return
    stored = UPLOAD_DIR.parent / photo_path
    if stored.is_file():
        stored.unlink()


@router.post(
    "/login",
    response_model=Token,
    responses={401: {"description": "Invalid credentials"}},
)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    identifier = credentials.username_or_email.strip()
    user = db.scalar(select(User).where((User.email == identifier) | (User.username == identifier)))
    if user is None or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    return Token(access_token=create_access_token(user.id))
