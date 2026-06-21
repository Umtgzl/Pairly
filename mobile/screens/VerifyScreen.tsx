import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { API_URL } from "../config";
import { supabase } from "../lib/supabase";

type Props = {
  email: string;
  onVerified: () => void;
  onBack: () => void;
};

export default function VerifyScreen({ email, onVerified, onBack }: Props) {
  const [code, setCode] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  const dogrula = async () => {
    const temizKod = code.trim();
    if (temizKod.length < 6) {
      Alert.alert("Eksik kod", "Lütfen e-postana gelen 6 haneli kodu gir.");
      return;
    }
    setYukleniyor(true);
    try {
      const cevap = await fetch(`${API_URL}/auth/verify-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: temizKod }),
      });
      if (!cevap.ok) {
        const hata = await cevap.json();
        throw new Error(hata.detail || "Kod doğrulanamadı");
      }
      const veri = await cevap.json();

      // Backend'den gelen oturumu mobil Supabase istemcisine kuruyoruz,
      // böylece kullanıcı "giriş yapmış" sayılır ve oturum telefonda saklanır.
      await supabase.auth.setSession({
        access_token: veri.access_token,
        refresh_token: veri.refresh_token,
      });

      onVerified(); // giriş başarılı
    } catch (e: any) {
      Alert.alert("Hata", e.message || "Kod geçersiz veya süresi dolmuş.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.inner}>
        <TouchableOpacity onPress={onBack} style={styles.geri}>
          <Text style={styles.geriText}>‹ Geri</Text>
        </TouchableOpacity>

        <Text style={styles.baslik}>Kodu Gir</Text>
        <Text style={styles.alt}>
          <Text style={{ fontWeight: "700" }}>{email}</Text> adresine gönderdiğimiz
          6 haneli kodu gir.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="••••••"
          placeholderTextColor="#C9C5B8"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          textAlign="center"
        />

        <TouchableOpacity
          style={[styles.buton, yukleniyor && styles.butonPasif]}
          onPress={dogrula}
          disabled={yukleniyor}
        >
          {yukleniyor
            ? <ActivityIndicator color="#FFFFFF" />
            : <Text style={styles.butonText}>Doğrula ve Gir</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  inner: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  geri: { position: "absolute", top: 60, left: 20 },
  geriText: { fontSize: 17, color: "#7A8C6E", fontWeight: "600" },
  baslik: { fontSize: 30, fontWeight: "800", color: "#2C2A24", letterSpacing: -0.5 },
  alt: { fontSize: 15, color: "#6B6860", marginTop: 8, marginBottom: 28, lineHeight: 21 },
  input: {
    backgroundColor: "#FFFFFF", borderRadius: 12, paddingVertical: 18,
    fontSize: 28, letterSpacing: 8, color: "#2C2A24",
    borderWidth: 1, borderColor: "rgba(44,42,36,0.1)", fontWeight: "700",
  },
  buton: {
    backgroundColor: "#7A8C6E", borderRadius: 12, paddingVertical: 16,
    alignItems: "center", marginTop: 16,
  },
  butonPasif: { opacity: 0.6 },
  butonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});