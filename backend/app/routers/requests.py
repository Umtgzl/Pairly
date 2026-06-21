from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from app.database import get_supabase
from app.auth_utils import get_current_user
from app.models.request import RequestOut, RequestCreate

# APIRouter, ilgili endpoint'leri bir arada tutmamızı sağlar.
# prefix="/requests" → bu dosyadaki tüm yollar /requests ile başlar.
router = APIRouter(prefix="/requests", tags=["requests"])


@router.get("", response_model=list[RequestOut])
def list_requests():
    """Feed için açık talepleri listeler.
    'Önce göster sonra sor' mantığı: bu uç nokta giriş gerektirmez."""
    supabase = get_supabase()

    # En yeni talep en üstte gelsin diye created_at'e göre tersten sırala.
    sonuc = (
        supabase.table("requests")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    simdi = datetime.now(timezone.utc)
    talepler = []

    for satir in sonuc.data:
        # Oturum zamanı şu andan önce mi? Öyleyse 'süresi geçti' olarak işaretle.
        zaman = datetime.fromisoformat(satir["zaman"])
        satir["suresi_gecti"] = zaman < simdi
        talepler.append(satir)

    return talepler


@router.post("", response_model=RequestOut, status_code=201)
def create_request(yeni: RequestCreate, user: dict = Depends(get_current_user)):
    """Yeni bir çalışma talebi (oturum) oluşturur.
    owner_id token'dan alınır — kullanıcı başkası adına talep açamaz."""
    supabase = get_supabase()

    # Pydantic modelini veritabanına yazılabilir sözlüğe çevir.
    kayit = yeni.model_dump()
    kayit["owner_id"] = user["id"]            # kimlik token'dan, güvenli
    kayit["zaman"] = yeni.zaman.isoformat()   # datetime'ı ISO metne çevir

    try:
        sonuc = supabase.table("requests").insert(kayit).execute()
    except Exception as e:
        # Gerçek hatayı görelim diye dışarı veriyoruz (geçici, debug için)
        raise HTTPException(status_code=500, detail=f"INSERT hatası: {str(e)}")

    if not sonuc.data:
        raise HTTPException(status_code=500, detail="Talep kaydedilemedi (boş sonuç).")

    # Eklenen kaydı geri döndür. Yeni talep olduğu için süresi henüz geçmedi.
    olusan = sonuc.data[0]
    olusan["suresi_gecti"] = False
    return olusan