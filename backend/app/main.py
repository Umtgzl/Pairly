from fastapi import FastAPI
from app.routers import requests, auth, profiles, matches, chat

app = FastAPI(title="Pairly API", version="0.1.0")

# Talep (requests) endpoint'lerini uygulamaya bağla.
app.include_router(requests.router)
app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(matches.router)
app.include_router(chat.router)


@app.get("/health")
def health_check():
    """Sunucunun ayakta olup olmadığını kontrol eden basit uç nokta."""
    return {"status": "ok", "service": "pairly-api"}