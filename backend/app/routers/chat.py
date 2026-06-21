from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_community.vectorstores import Chroma

router = APIRouter(prefix="/chat", tags=["chat"])

CHROMA_DIZIN = "chroma_db"

# --- RAG bileşenlerini bir kez hazırlıyoruz (her istekte yeniden kurmamak için) ---
_embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
_vectorstore = Chroma(persist_directory=CHROMA_DIZIN, embedding_function=_embeddings)
_llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2)

# Botun nasıl davranacağını anlatan sistem yönergesi.
SISTEM = """Sen Pairly uygulamasının akademik danışman botusun.
Erciyes Üniversitesi Bilgisayar Mühendisliği öğrencilerine yardımcı oluyorsun.
SADECE sana verilen BAĞLAM'a dayanarak Türkçe, kısa ve net cevap ver.
Bağlamda cevap yoksa "Bu konuda elimde bilgi yok, bölüm sekreterliğine danışman daha doğru olur." de.
Uydurma bilgi verme."""


class ChatIn(BaseModel):
    soru: str


class ChatOut(BaseModel):
    cevap: str


@router.post("", response_model=ChatOut)
def chat(veri: ChatIn):
    """Kullanıcının sorusunu alır, Chroma'dan ilgili parçaları bulur,
    Gemini'ye bağlamla birlikte verip kaynağa dayalı cevap üretir (RAG)."""
    soru = veri.soru.strip()
    if not soru:
        raise HTTPException(status_code=400, detail="Soru boş olamaz.")

    try:
        # 1. RETRIEVAL: soruya en yakın 4 parçayı Chroma'dan getir.
        bulunan = _vectorstore.similarity_search(soru, k=4)
        baglam = "\n\n".join([p.page_content for p in bulunan])

        # 2. GENERATION: bağlam + soruyu Gemini'ye ver.
        istek = f"{SISTEM}\n\nBAĞLAM:\n{baglam}\n\nSORU: {soru}\n\nCEVAP:"
        sonuc = _llm.invoke(istek)
        return {"cevap": sonuc.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cevap üretilemedi: {str(e)}")