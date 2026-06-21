import os
from dotenv import load_dotenv
from supabase import create_client, Client

# backend/.env içindeki değişkenleri belleğe yükler
load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SECRET_KEY")

# Değerler okundu mu? (Anahtarı güvenlik için ekrana basmıyoruz)
print("URL okundu mu?        ->", url is not None)
print("Secret key okundu mu? ->", key is not None)

# Supabase istemcisini oluştur — backend artık veritabanıyla konuşabilir
supabase: Client = create_client(url, key)
print("Supabase istemcisi olusturuldu ✓"),

# --- Veritabanı okuma testi ---
# Tablolar boş ama sorgu çalışıyorsa, bağlantı gerçekten kuruldu demektir.
print("\nVeritabanına bağlanılıyor, tablolar okunuyor...")

for tablo in ["profiles", "requests", "matches"]:
    sonuc = supabase.table(tablo).select("*").execute()
    print(f"  {tablo:10} -> {len(sonuc.data)} kayıt (sorgu başarılı ✓)")

print("\nVeritabanı bağlantısı çalışıyor! 🎉")