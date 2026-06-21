import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { API_URL } from "../config";

export default function LoginScreen({ onCodeSent }: { onCodeSent: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  const kodGonder = async () => {
    const temiz = email.trim().toLowerCase();
    if (!temiz.endsWith("@erciyes.edu.tr")) {
      Alert.alert("Geçersiz e-posta", "Lütfen @erciyes.edu.tr uzantılı okul e-postanı gir.");
      return;
    }
    setYukleniyor(true);
    try {
      const cevap = await fetch(`${API_URL}/auth/send-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: temiz }),
      });
      if (!cevap.ok) {
        const hata = await cevap.json();
        throw new Error(hata.detail || "Kod gönderilemedi");
      }
      onCodeSent(temiz); // kod ekranına geç
    } catch (e: any) {
      Alert.alert("Hata", e.message || "Bir şeyler ters gitti.");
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
        <Text style={styles.baslik}>Giriş Yap</Text>
        <Text style={styles.alt}>
          Okul e-postanı gir, sana 6 haneli bir kod gönderelim.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="ornek@erciyes.edu.tr"
          placeholderTextColor="#A8A498"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
        />

        <TouchableOpacity
          style={[styles.buton, yukleniyor && styles.butonPasif]}
          onPress={kodGonder}
          disabled={yukleniyor}
        >
          {yukleniyor
            ? <ActivityIndicator color="#FFFFFF" />
            : <Text style={styles.butonText}>Kod Gönder</Text>}
        </TouchableOpacity>

        <Text style={styles.bilgi}>
          Yalnızca @erciyes.edu.tr uzantılı adresler kabul edilir.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  inner: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  baslik: { fontSize: 30, fontWeight: "800", color: "#2C2A24", letterSpacing: -0.5 },
  alt: { fontSize: 15, color: "#6B6860", marginTop: 8, marginBottom: 28, lineHeight: 21 },
  input: {
    backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 15,
    fontSize: 16, color: "#2C2A24", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)",
  },
  buton: {
    backgroundColor: "#7A8C6E", borderRadius: 12, paddingVertical: 16,
    alignItems: "center", marginTop: 16,
  },
  butonPasif: { opacity: 0.6 },
  butonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  bilgi: { fontSize: 12.5, color: "#A8A498", marginTop: 20, textAlign: "center" },
});