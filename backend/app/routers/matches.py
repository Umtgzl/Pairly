from fastapi import APIRouter, Depends, HTTPException
from app.database import get_supabase
from app.auth_utils import get_current_user
from app.models.match import MatchCreate, MatchOut

router = APIRouter(prefix="/matches", tags=["matches"])


@router.post("", response_model=MatchOut, status_code=201)
def create_match(veri: MatchCreate, user: dict = Depends(get_current_user)):
    """Giriş yapan kullanıcı bir talebe katılma isteği gönderir.
    joiner_id token'dan alınır — kullanıcı başkası adına katılamaz."""
    supabase = get_supabase()

    # Talep gerçekten var mı, ve kullanıcı kendi talebine katılmaya mı çalışıyor?
    talep = supabase.table("requests").select("owner_id").eq("id", veri.request_id).execute()
    if not talep.data:
        raise HTTPException(status_code=404, detail="Talep bulunamadı.")
    if talep.data[0]["owner_id"] == user["id"]:
        raise HTTPException(status_code=400, detail="Kendi talebine katılamazsın.")

    kayit = {"request_id": veri.request_id, "joiner_id": user["id"]}

    try:
        sonuc = supabase.table("matches").insert(kayit).execute()
    except Exception as e:
        # Aynı kişi aynı talebe iki kez katılmak isterse unique kısıt patlar.
        raise HTTPException(status_code=400, detail=f"Katılma isteği oluşturulamadı: {str(e)}")

    if not sonuc.data:
        raise HTTPException(status_code=500, detail="Katılma isteği kaydedilemedi.")

    return sonuc.data[0]


@router.get("/incoming", response_model=list[MatchOut])
def incoming_matches(user: dict = Depends(get_current_user)):
    """Giriş yapan kullanıcının taleplerine gelen katılma isteklerini listeler.
    Yani 'benim taleplerime kim katılmak istedi?'"""
    supabase = get_supabase()

    # Önce bu kullanıcının taleplerinin id'lerini bul.
    benim = supabase.table("requests").select("id").eq("owner_id", user["id"]).execute()
    talep_idler = [t["id"] for t in benim.data]
    if not talep_idler:
        return []

    # O taleplere gelen, hâlâ beklemede olan eşleşmeleri getir.
    sonuc = (
        supabase.table("matches")
        .select("*")
        .in_("request_id", talep_idler)
        .eq("durum", "pending")
        .execute()
    )
    return sonuc.data