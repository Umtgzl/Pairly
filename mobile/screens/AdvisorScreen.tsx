import React, { useState, useRef } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { API_URL } from "../config";

type Mesaj = { rol: "kullanici" | "bot"; metin: string };

const ORNEK_SORULAR = [
  "Staj kaç iş günü?",
  "Veri Yapıları kaçıncı yarıyılda?",
  "Mezun olmak için ne gerekir?",
  "Kayseri'de hangi yurtlar var?",
];

export default function AdvisorScreen({ onClose }: { onClose: () => void }) {
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([
    { rol: "bot", metin: "Merhaba! Ben Pairly akademik danışmanın. Dersler, staj, mezuniyet gibi konularda sana yardımcı olabilirim. Ne sormak istersin?" },
  ]);
  const [girdi, setGirdi] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const gonder = async (soru?: string) => {
    const metin = (soru ?? girdi).trim();
    if (!metin || yukleniyor) return;

    setMesajlar((m) => [...m, { rol: "kullanici", metin }]);
    setGirdi("");
    setYukleniyor(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const cevap = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ soru: metin }),
      });
      const veri = await cevap.json();
      const botCevap = cevap.ok ? veri.cevap : "Üzgünüm, şu an cevap veremiyorum.";
      setMesajlar((m) => [...m, { rol: "bot", metin: botCevap }]);
    } catch {
      setMesajlar((m) => [...m, { rol: "bot", metin: "Bağlantı hatası. Tekrar dener misin?" }]);
    } finally {
      setYukleniyor(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Feather name="chevron-left" size={26} color="#2C2A24" />
        </TouchableOpacity>
        <View style={styles.headerOrta}>
          <Text style={styles.headerBaslik}>Akademik Danışman</Text>
          <Text style={styles.headerAlt}>Erciyes BM bilgileriyle</Text>
        </View>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.mesajlar}
        contentContainerStyle={{ padding: 18, paddingBottom: 8 }}
      >
        {mesajlar.map((m, i) => (
          <View
            key={i}
            style={[styles.baloncuk, m.rol === "kullanici" ? styles.kullaniciBaloncuk : styles.botBaloncuk]}
          >
            <Text style={m.rol === "kullanici" ? styles.kullaniciText : styles.botText}>{m.metin}</Text>
          </View>
        ))}

        {yukleniyor && (
          <View style={[styles.baloncuk, styles.botBaloncuk]}>
            <ActivityIndicator size="small" color="#7A8C6E" />
          </View>
        )}

        {/* Örnek sorular sadece ilk başta görünür */}
        {mesajlar.length === 1 && (
          <View style={styles.ornekWrap}>
            {ORNEK_SORULAR.map((s) => (
              <TouchableOpacity key={s} style={styles.ornekChip} onPress={() => gonder(s)}>
                <Text style={styles.ornekText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.girdiBar}>
        <TextInput
          style={styles.input}
          placeholder="Bir şey sor..."
          placeholderTextColor="#A8A498"
          value={girdi}
          onChangeText={setGirdi}
          onSubmitEditing={() => gonder()}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.gonderBtn} onPress={() => gonder()} disabled={yukleniyor}>
          <Feather name="arrow-up" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingTop: 56, paddingBottom: 14, paddingHorizontal: 18,
    borderBottomWidth: 1, borderBottomColor: "rgba(44,42,36,0.08)",
  },
  headerOrta: { alignItems: "center" },
  headerBaslik: { fontSize: 17, fontWeight: "800", color: "#2C2A24" },
  headerAlt: { fontSize: 12, color: "#A8A498", marginTop: 1 },
  mesajlar: { flex: 1 },
  baloncuk: { maxWidth: "82%", borderRadius: 16, paddingHorizontal: 15, paddingVertical: 11, marginBottom: 10 },
  kullaniciBaloncuk: { alignSelf: "flex-end", backgroundColor: "#7A8C6E", borderBottomRightRadius: 4 },
  botBaloncuk: { alignSelf: "flex-start", backgroundColor: "#FFFFFF", borderBottomLeftRadius: 4, borderWidth: 1, borderColor: "rgba(44,42,36,0.06)" },
  kullaniciText: { color: "#FFFFFF", fontSize: 15, lineHeight: 21 },
  botText: { color: "#2C2A24", fontSize: 15, lineHeight: 21 },
  ornekWrap: { marginTop: 8, gap: 8 },
  ornekChip: { backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: "rgba(122,140,110,0.3)" },
  ornekText: { color: "#5F7050", fontSize: 14, fontWeight: "500" },
  girdiBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 28,
    borderTopWidth: 1, borderTopColor: "rgba(44,42,36,0.08)", backgroundColor: "#F7F4EE",
  },
  input: {
    flex: 1, backgroundColor: "#FFFFFF", borderRadius: 22, paddingHorizontal: 18, paddingVertical: 12,
    fontSize: 15, color: "#2C2A24", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)",
  },
  gonderBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#7A8C6E", alignItems: "center", justifyContent: "center" },
});