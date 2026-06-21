from pydantic import BaseModel, EmailStr


class SendCodeIn(BaseModel):
    """Kod gönderme isteği: sadece e-posta."""
    email: EmailStr


class VerifyCodeIn(BaseModel):
    """Kod doğrulama isteği: e-posta + 6 haneli kod."""
    email: EmailStr
    code: str