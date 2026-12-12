import os
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

USERNAME_PATTERN = r"^[A-Za-z0-9_]+$"
PHONE_PATTERN = r"^[0-9+\-() ]+$"
ALLOWED_PHOTO_SUFFIXES = {".jpg", ".jpeg", ".png"}


def format_errors(errors: list[dict]) -> dict:
    formatted = []
    for error in errors:
        if "loc" in error:
            location = [
                str(part)
                for part in error.get("loc", ())
                if part not in {"body", "query", "path", "header", "cookie"}
            ]
            field = ".".join(location) if location else "body"
            message = str(error.get("msg", "Invalid value"))
            if message.startswith("Value error, "):
                message = message.removeprefix("Value error, ")
        else:
            field = str(error.get("field", "body"))
            message = str(error.get("message", "Invalid value"))
        formatted.append({"field": field, "message": message})
    return {"message": "Validation failed", "errors": formatted}


def assert_profile_photo_type(filename: str | None) -> None:
    if not filename:
        raise ValueError("profile photo must be a .jpg, .jpeg, or .png file")
    suffix = os.path.splitext(filename)[1].lower()
    if suffix not in ALLOWED_PHOTO_SUFFIXES:
        raise ValueError("profile photo must be a .jpg, .jpeg, or .png file")


def _blank_to_none(value):
    if isinstance(value, str) and value.strip() == "":
        return None
    return value


def _password_has_digit(value: str) -> str:
    if not any(character.isdigit() for character in value):
        raise ValueError("password must contain at least 1 digit")
    return value


def _phone_has_digit(value: str) -> str:
    if not any(character.isdigit() for character in value):
        raise ValueError("phone must contain at least 1 digit")
    digit_count = sum(character.isdigit() for character in value)
    if digit_count < 10 or digit_count > 15:
        raise ValueError("phone must contain 10 to 15 digits")
    return value


class RegisterForm(BaseModel):
    email: EmailStr = Field(max_length=255)
    username: str = Field(min_length=3, max_length=100, pattern=USERNAME_PATTERN)
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=1, max_length=255)
    phone: str = Field(min_length=1, max_length=50, pattern=PHONE_PATTERN)
    address: str | None = None
    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=50)
    highest_qualification: str | None = Field(default=None, max_length=255)
    university: str | None = Field(default=None, max_length=255)
    graduation_year: int | None = Field(default=None, ge=1950, le=2100)
    job_title: str | None = Field(default=None, max_length=255)
    company_name: str | None = Field(default=None, max_length=255)
    experience_years: int | None = Field(default=None, ge=0, le=60)

    @field_validator(
        "address",
        "date_of_birth",
        "gender",
        "highest_qualification",
        "university",
        "graduation_year",
        "job_title",
        "company_name",
        "experience_years",
        mode="before",
    )
    @classmethod
    def blank_optional_fields(cls, value):
        return _blank_to_none(value)

    @field_validator("username", "full_name", "phone", mode="before")
    @classmethod
    def strip_required_text(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("password")
    @classmethod
    def password_contains_digit(cls, value: str) -> str:
        return _password_has_digit(value)

    @field_validator("phone")
    @classmethod
    def phone_contains_digit(cls, value: str) -> str:
        return _phone_has_digit(value)


class LoginRequest(BaseModel):
    username_or_email: str = Field(min_length=1)
    password: str = Field(min_length=1)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "username_or_email": "test@example.com",
                "password": "password123",
            }
        }
    )


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    full_name: str
    date_of_birth: date | None = None
    gender: str | None = None
    phone: str
    address: str | None = None
    highest_qualification: str | None = None
    university: str | None = None
    graduation_year: int | None = None
    job_title: str | None = None
    company_name: str | None = None
    experience_years: int | None = None
    profile_photo_path: str | None = None
    updated_at: datetime


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    username: str
    created_at: datetime
    profile: ProfileOut


class DashboardOut(UserOut):
    pass


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=255)
    phone: str | None = Field(default=None, min_length=1, max_length=50, pattern=PHONE_PATTERN)
    address: str | None = None
    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=50)
    highest_qualification: str | None = Field(default=None, max_length=255)
    university: str | None = Field(default=None, max_length=255)
    graduation_year: int | None = Field(default=None, ge=1950, le=2100)
    job_title: str | None = Field(default=None, max_length=255)
    company_name: str | None = Field(default=None, max_length=255)
    experience_years: int | None = Field(default=None, ge=0, le=60)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "full_name": "Updated Name",
                "phone": "9876543210",
                "address": "New Address",
                "date_of_birth": "2000-01-01",
                "gender": "Female",
                "highest_qualification": "B.Tech",
                "university": "ABC University",
                "graduation_year": 2024,
                "job_title": "Developer",
                "company_name": "XYZ",
                "experience_years": 1,
            }
        }
    )

    @field_validator(
        "address",
        "date_of_birth",
        "gender",
        "highest_qualification",
        "university",
        "graduation_year",
        "job_title",
        "company_name",
        "experience_years",
        mode="before",
    )
    @classmethod
    def blank_optional_fields(cls, value):
        return _blank_to_none(value)

    @field_validator("full_name", "phone")
    @classmethod
    def required_text_not_blank(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @field_validator("phone")
    @classmethod
    def phone_contains_digit(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _phone_has_digit(value)
