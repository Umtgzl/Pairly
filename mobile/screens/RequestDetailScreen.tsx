import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { apiFetch } from "../lib/api";

type Talep = {
  id: string;
  tip: "birlikte" | "yardim";
  ders: string;
  konu: string | null;
  yer: string;
  zaman: string;
  not_metni: string | null;
  durum: string;
  suresi_gecti: boolean;
};

function tarihFormatla(iso: string) {
  const d = new Date(iso);
  const aylar = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const saat = d.getHours().toString().padStart(2, "0");
  const dakika = d.getMinutes().toString().padStart(2, "0");
  return `${d.getDate()} ${aylar[d.getMonth()]}, ${saat}:${dakika}`;
}

export default function RequestDetailScreen({
  talep, girisli, onClose, onKatildi, onGirisGerek,
}: {
  talep: Talep;
  girisli: boolean;
  onClose: () => void;
  onKatildi: () => void;
  onGirisGerek: () => void;
}) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const yardim = talep.tip === "yardim";
  const rozetRenk = yardim ? "#B86A3E" : "#5F7050";

  const katil = async () => {
    if (!girisli) { onGirisGerek(); return; }
    setYukleniyor(true);
    try {
      const cevap = await apiFetch("/matches", {
        method: "POST",
        body: JSON.stringify({ request_id: talep.id }),
      });
      if (!cevap.ok) {
        const hata = await cevap.json().catch(() => ({}));
        const mesaj = typeof hata.detail === "string" ? hata.detail : "Katılma isteği gönderilemedi.";
        throw new Error(mesaj);
      }
      Alert.alert("İstek gönderildi", "Talep sahibine katılma isteğin iletildi.", [
        { text: "Tamam", onPress: onKatildi },
      ]);
    } catch (e: any) {
      Alert.alert("Hata", e.message || "Bir şeyler ters gitti.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onClose} style={styles.kapat}>
        <Text style={styles.kapatText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.inner}>
        <Text style={[styles.rozet, { color: rozetRenk }]}>
          {yardim ? "YARDIMA İHTİYACIM VAR" : "ÇALIŞMA ARKADAŞI ARIYORUM"}
        </Text>

        <Text style={styles.ders}>{talep.ders}</Text>
        {talep.konu ? <Text style={styles.konu}>{talep.konu}</Text> : null}

        <View style={styles.ayrac} />

        <View style={styles.satir}>
          <Feather name="map-pin" size={18} color="#6B6860" />
          <Text style={styles.satirText}>{talep.yer}</Text>
        </View>
        <View style={styles.satir}>
          <Feather name="clock" size={18} color="#6B6860" />
          <Text style={styles.satirText}>{tarihFormatla(talep.zaman)}</Text>
        </View>

        {talep.not_metni ? (
          <View style={styles.notKutu}>
            <Text style={styles.notText}>"{talep.not_metni}"</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.altBar}>
        {talep.suresi_gecti ? (
          <View style={[styles.buton, styles.butonPasif]}>
            <Text style={styles.butonText}>Bu oturumun süresi geçti</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.buton} onPress={katil} disabled={yukleniyor}>
            {yukleniyor ? <ActivityIndicator color="#FFFFFF" /> : (
              <Text style={styles.butonText}>{girisli ? "Katıl" : "Katılmak için giriş yap"}</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  kapat: { position: "absolute", top: 58, right: 24, zIndex: 10 },
  kapatText: { fontSize: 22, color: "#6B6860", fontWeight: "600" },
  inner: { flex: 1, paddingHorizontal: 28, paddingTop: 120 },
  rozet: { fontSize: 12.5, fontWeight: "700", letterSpacing: 0.5 },
  ders: { fontSize: 28, fontWeight: "800", color: "#2C2A24", marginTop: 14, letterSpacing: -0.5, lineHeight: 34 },
  konu: { fontSize: 16, color: "#6B6860", marginTop: 8, lineHeight: 23 },
  ayrac: { height: 1, backgroundColor: "rgba(44,42,36,0.1)", marginVertical: 26 },
  satir: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  satirText: { fontSize: 16, color: "#2C2A24", fontWeight: "500" },
  notKutu: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, marginTop: 12, borderWidth: 1, borderColor: "rgba(44,42,36,0.08)" },
  notText: { fontSize: 15, color: "#2C2A24", fontStyle: "italic", lineHeight: 22 },
  altBar: { padding: 24, paddingBottom: 40 },
  buton: { backgroundColor: "#7A8C6E", borderRadius: 12, paddingVertical: 17, alignItems: "center" },
  butonPasif: { backgroundColor: "#C9C5B8" },
  butonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});