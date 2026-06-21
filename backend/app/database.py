from supabase import create_client, Client
from app.config import settings

# Tek bir Supabase istemcisi oluşturup tüm uygulamaya paylaştırıyoruz.
supabase: Client = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_SECRET_KEY,
)


def get_supabase() -> Client:
    """Endpoint'lerin Supabase istemcisine erişmesi için yardımcı fonksiyon."""
    return supabase