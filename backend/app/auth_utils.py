from fastapi import Header, HTTPException
from app.database import get_supabase


def get_current_user(authorization: str = Header(None)) -> dict:
    """Gelen isteğin Authorization header'ındaki token'dan kullanıcıyı çözer.
    Korumalı endpoint'ler bunu kullanarak 'isteği kim yaptı?' sorusunu güvenle yanıtlar.
    Kullanıcı sahte user_id gönderemez; kimlik token'dan gelir."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Giriş yapılmamış.")

    token = authorization.split(" ", 1)[1]
    supabase = get_supabase()

    try:
        # Token'ı Supabase'e doğrulatıp kullanıcıyı al.
        cevap = supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Oturum geçersiz veya süresi dolmuş.")

    if not cevap or not cevap.user:
        raise HTTPException(status_code=401, detail="Kullanıcı bulunamadı.")

    return {"id": cevap.user.id, "email": cevap.user.email}