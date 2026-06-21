"""rag_data/ içindeki tüm belgeleri parçalayıp Gemini ile embedding'leyip
Chroma'ya kaydeden besleme betiği. Bir kez çalıştırılır: python ingest.py
"""
import glob
from dotenv import load_dotenv
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma

load_dotenv()

CHROMA_DIZIN = "chroma_db"
KAYNAK_KLASOR = "rag_data"


def main():
    # rag_data klasöründeki tüm .md dosyalarını bul ve yükle.
    dosyalar = glob.glob(f"{KAYNAK_KLASOR}/*.md")
    print(f"{len(dosyalar)} belge bulundu: {dosyalar}")

    dokumanlar = []
    for yol in dosyalar:
        loader = TextLoader(yol, encoding="utf-8")
        dokumanlar.extend(loader.load())

    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=80)
    parcalar = splitter.split_documents(dokumanlar)
    print(f"{len(parcalar)} parça oluşturuldu.")

    print("Embedding modeli hazırlanıyor (Gemini)...")
    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")

    print("Embedding'leniyor ve Chroma'ya kaydediliyor...")
    Chroma.from_documents(
        documents=parcalar,
        embedding=embeddings,
        persist_directory=CHROMA_DIZIN,
    )
    print(f"Bitti. Vektörler '{CHROMA_DIZIN}' klasörüne kaydedildi.")


if __name__ == "__main__":
    main()