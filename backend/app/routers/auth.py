from fastapi import APIRouter, HTTPException
from app.database import get_supabase
from app.models.auth import SendCodeIn, VerifyCodeIn

router = APIRouter(prefix="/auth", tags=["auth"])

# Sadece bu uzantılı e-postalara izin veriyoruz (Erciyes doğrulaması).
IZINLI_DOMAIN = "@erciyes.edu.tr"


@router.post("/send-code")
def send_code(veri: SendCodeIn):
    """E-posta adresine 6 haneli giriş kodu gönderir.
    Domain kontrolü burada (sunucu tarafında) zorunlu kılınır."""
    email = veri.email.lower().strip()

    if not email.endswith(IZINLI_DOMAIN):
        raise HTTPException(
            status_code=403,
            detail="Yalnızca @erciyes.edu.tr uzantılı e-postalar kullanılabilir.",
        )

    supabase = get_supabase()
    try:
        # sign_in_with_otp: kullanıcı yoksa oluşturur, varsa giriş kodu yollar.
        supabase.auth.sign_in_with_otp({
            "email": email,
            "options": {
                "should_create_user": True,
                "email_redirect_to": None,
            },
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Kod gönderilemedi: {str(e)}")

    return {"message": "Doğrulama kodu e-posta adresine gönderildi."}


@router.post("/verify-code")
def verify_code(veri: VerifyCodeIn):
    """E-posta + kodu doğrular. Başarılıysa oturum bilgisi döner."""
    email = veri.email.lower().strip()
    code = veri.code.strip()

    supabase = get_supabase()
    try:
        sonuc = supabase.auth.verify_otp(
            {"email": email, "token": code, "type": "email"}
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Kod geçersiz veya süresi dolmuş.")

    if not sonuc.session:
        raise HTTPException(status_code=400, detail="Doğrulama başarısız.")

    # Mobil tarafın saklayacağı oturum bilgileri.
    return {
        "access_token": sonuc.session.access_token,
        "refresh_token": sonuc.session.refresh_token,
        "user_id": sonuc.user.id,
        "email": sonuc.user.email,
    }