from pydantic import BaseModel


class MatchCreate(BaseModel):
    """Bir talebe katılma isteği. joiner_id token'dan gelir, gönderilmez."""
    request_id: str


class MatchOut(BaseModel):
    """Bir eşleşme isteğini dışarı verirken kullandığımız şekil."""
    id: str
    request_id: str
    joiner_id: str
    durum: str