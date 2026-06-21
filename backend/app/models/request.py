from datetime import datetime
from typing import Optional
from pydantic import BaseModel

# Pydantic modelleri, API'ye gelen/giden verinin "şeklini" tanımlar.
# FastAPI bunları kullanarak otomatik doğrulama + dokümantasyon üretir.


class RequestOut(BaseModel):
    """Feed'de bir talebi mobil uygulamaya gönderirken kullandığımız şekil."""
    id: str
    owner_id: str
    tip: str                      # 'birlikte' veya 'yardim'
    ders: str
    konu: Optional[str] = None
    yer: str
    zaman: datetime
    not_metni: Optional[str] = None
    durum: str
    created_at: datetime
    suresi_gecti: bool            # backend hesaplar: oturum zamanı geçti mi?


class RequestCreate(BaseModel):
    """Mobil uygulamadan yeni talep oluştururken gelen veri.
    Kullanıcı sadece bunları gönderir; id/durum/created_at'i backend üretir."""
    tip: str                      # 'birlikte' veya 'yardim'
    ders: str
    konu: Optional[str] = None
    yer: str
    zaman: datetime
    not_metni: Optional[str] = None