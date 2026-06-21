import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    SUPABASE_URL: str = os.getenv("SUPABASE_URL")
    SUPABASE_SECRET_KEY: str = os.getenv("SUPABASE_SECRET_KEY")

    def __init__(self):
        # Kritik ayarlar eksikse, uygulama daha açılırken net bir hata versin 
        if not self.SUPABASE_URL or not self.SUPABASE_SECRET_KEY:
            raise RuntimeError(
                "SUPABASE_URL veya SUPABASE_SECRET_KEY .env dosyasında bulunamadı."
            )


settings = Settings()