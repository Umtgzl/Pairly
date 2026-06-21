from fastapi import APIRouter, Depends, HTTPException
from app.database import get_supabase
from app.auth_utils import get_current_user
from app.models.profile import ProfileCreate, ProfileOut

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("/me", response_model=ProfileOut)
def get_my_profile(user: dict = Depends(get_current_user)):
    """Giriş yapan kullanıcının profilini döner. Yoksa 404."""
    supabase = get_supabase()
    sonuc = supabase.table("profiles").select("*").eq("id", user["id"]).execute()

    if not sonuc.data:
        raise HTTPException(status_code=404, detail="Profil bulunamadı.")

    return sonuc.data[0]


@router.post("/me", response_model=ProfileOut, status_code=201)
def create_my_profile(veri: ProfileCreate, user: dict = Depends(get_current_user)):
    """Giriş yapan kullanıcı için profil oluşturur (ya da varsa günceller).
    id token'dan gelir — kullanıcı başkasının profilini oluşturamaz."""
    if veri.sinif < 1 or veri.sinif > 4:
        raise HTTPException(status_code=400, detail="Sınıf 1 ile 4 arasında olmalı.")

    supabase = get_supabase()
    kayit = veri.model_dump()
    kayit["id"] = user["id"]  # kimlik token'dan, güvenli

    # upsert: profil yoksa oluşturur, varsa günceller.
    sonuc = supabase.table("profiles").upsert(kayit).execute()

    if not sonuc.data:
        raise HTTPException(status_code=500, detail="Profil kaydedilemedi.")

    return sonuc.data[0]