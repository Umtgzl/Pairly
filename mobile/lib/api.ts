import { supabase } from "./supabase";
import { API_URL } from "../config";

// Giriş yapan kullanıcının token'ını ekleyerek backend'e istek atar.
// Korumalı endpoint'ler (profil, talep oluşturma) bunu kullanır.
export async function apiFetch(path: string, options: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const cevap = await fetch(`${API_URL}${path}`, { ...options, headers });
  return cevap;
}