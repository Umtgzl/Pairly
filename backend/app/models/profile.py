from typing import List, Optional
from pydantic import BaseModel


class ProfileCreate(BaseModel):
    """Profil oluşturma/güncelleme için gelen veri.
    user_id GÖNDERİLMEZ — token'dan güvenli şekilde alınır."""
    ad: str
    bolum: str = "Bilgisayar Mühendisliği"
    sinif: int                      # 1-4
    guclu_dersler: List[str] = []   # ders adları
    yardim_dersler: List[str] = []


class ProfileOut(BaseModel):
    """Profili dışarı verirken kullandığımız şekil."""
    id: str
    ad: str
    bolum: str
    sinif: int
    guclu_dersler: List[str]
    yardim_dersler: List[str]