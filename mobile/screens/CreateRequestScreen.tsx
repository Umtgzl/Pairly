import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert, Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { apiFetch } from "../lib/api";
import { API_URL } from "../config";

const DERSLER = [
  "Bilgisayar Mühendisliğine Giriş",
  "Veri Yapıları ve Algoritmalar",
  "System Programming",
  "Nesneye Dayalı Programlama",
  "Veritabanı Yönetim Sistemleri",
  "İşletim Sistemleri",
  "Bilgisayar Ağları",
  "Ayrık Matematik",
  "Diferansiyel Denklemler",
  "Lineer Cebir",
];

const YERLER = [
  "Merkez Kütüphane", "7/24 Kütüphane", "Mühendislik Kantini",
  "Teknokent Kafe", "Yemekhane Önü", "Farketmez",
];

export default function CreateRequestScreen({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const [tip, setTip] = useState<"birlikte" | "yardim">("birlikte");
  const [ders, setDers] = useState<string | null>(null);
  const [konu, setKonu] = useState("");
  const [yer, setYer] = useState<string | null>(null);
  const [zaman, setZaman] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000));
  const [pickerAcik, setPickerAcik] = useState(false);
  const [not, setNot] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  const kaydet = async () => {
    if (!ders) { Alert.alert("Eksik", "Lütfen bir ders seç."); return; }
    if (!yer) { Alert.alert("Eksik", "Lütfen bir yer seç."); return; }

    setYukleniyor(true);
    try {
      const govde = {
        tip,
        ders,
        konu: konu.trim() || null,
        yer,
        zaman: zaman.toISOString(),
        not_metni: not.trim() || null,
      };
      console.log("GÖNDERİLEN:", JSON.stringify(govde));
      console.log("ADRES:", `${API_URL}/requests`);

      const cevap = await apiFetch("/requests", {
        method: "POST",
        body: JSON.stringify(govde),
      });

      console.log("CEVAP STATUS:", cevap.status);

      if (!cevap.ok) {
        const hata = await cevap.json().catch(() => ({}));
        const mesaj = typeof hata.detail === "string"
          ? hata.detail
          : JSON.stringify(hata.detail || hata);
        console.log("Talep hatası:", cevap.status, mesaj);
        throw new Error(`(${cevap.status}) ${mesaj}`);
      }

      onDone();
    } catch (e: any) {
      Alert.alert("Hata", e.message || "Bir şeyler ters gitti.");
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24, paddingTop: 64, paddingBottom: 60 }}>
      <TouchableOpacity onPress={onClose} style={styles.kapat}>
        <Text style={styles.kapatText}>✕</Text>
      </TouchableOpacity>

      <Text style={styles.baslik}>Talep Oluştur</Text>
      <Text style={styles.alt}>Bir çalışma oturumu aç, isteyenler katılsın.</Text>

      <Text style={styles.etiket}>Ne arıyorsun?</Text>
      <View style={styles.tipRow}>
        <TouchableOpacity
          style={[styles.tipBtn, tip === "birlikte" && styles.tipBtnSecili]}
          onPress={() => setTip("birlikte")}
        >
          <Text style={[styles.tipText, tip === "birlikte" && styles.tipTextSecili]}>Çalışma Arkadaşı</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tipBtn, tip === "yardim" && styles.tipBtnSecili]}
          onPress={() => setTip("yardim")}
        >
          <Text style={[styles.tipText, tip === "yardim" && styles.tipTextSecili]}>Yardım Arıyorum</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.etiket}>Hangi ders?</Text>
      <View style={styles.chipWrap}>
        {DERSLER.map((d) => (
          <TouchableOpacity key={d} style={[styles.chip, ders === d && styles.chipSecili]} onPress={() => setDers(d)}>
            <Text style={[styles.chipText, ders === d && styles.chipTextSecili]}>{d}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.etiket}>Konu (opsiyonel)</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn. Laplace dönüşümleri"
        placeholderTextColor="#A8A498"
        value={konu}
        onChangeText={setKonu}
      />

      <Text style={styles.etiket}>Nerede?</Text>
      <View style={styles.chipWrap}>
        {YERLER.map((y) => (
          <TouchableOpacity key={y} style={[styles.chip, yer === y && styles.chipSecili]} onPress={() => setYer(y)}>
            <Text style={[styles.chipText, yer === y && styles.chipTextSecili]}>{y}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.etiket}>Ne zaman?</Text>
      <TouchableOpacity style={styles.input} onPress={() => setPickerAcik(true)}>
        <Text style={styles.tarihText}>
          {zaman.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
        </Text>
      </TouchableOpacity>
      {pickerAcik && (
        <DateTimePicker
          value={zaman}
          mode="datetime"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, secilen) => {
            setPickerAcik(Platform.OS === "ios");
            if (secilen) setZaman(secilen);
          }}
        />
      )}

      <Text style={styles.etiket}>Kısa not (opsiyonel)</Text>
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: "top" }]}
        placeholder="Örn. Birlikte soru çözelim"
        placeholderTextColor="#A8A498"
        value={not}
        onChangeText={setNot}
        multiline
      />

      <TouchableOpacity style={[styles.buton, yukleniyor && styles.butonPasif]} onPress={kaydet} disabled={yukleniyor}>
        {yukleniyor ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.butonText}>Talebi Yayınla</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  kapat: { position: "absolute", top: 58, right: 24, zIndex: 10 },
  kapatText: { fontSize: 22, color: "#6B6860", fontWeight: "600" },
  baslik: { fontSize: 28, fontWeight: "800", color: "#2C2A24", letterSpacing: -0.5 },
  alt: { fontSize: 15, color: "#6B6860", marginTop: 6, marginBottom: 16, lineHeight: 21 },
  etiket: { fontSize: 15, fontWeight: "700", color: "#2C2A24", marginTop: 22, marginBottom: 10 },
  tipRow: { flexDirection: "row", gap: 10 },
  tipBtn: { flex: 1, backgroundColor: "#FFFFFF", borderRadius: 12, paddingVertical: 14, alignItems: "center", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)" },
  tipBtnSecili: { backgroundColor: "#7A8C6E", borderColor: "#7A8C6E" },
  tipText: { fontSize: 14, fontWeight: "700", color: "#2C2A24" },
  tipTextSecili: { color: "#FFFFFF" },
  input: { backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: "#2C2A24", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)" },
  tarihText: { fontSize: 16, color: "#2C2A24" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: "#FFFFFF", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: "rgba(44,42,36,0.1)" },
  chipSecili: { backgroundColor: "#7A8C6E", borderColor: "#7A8C6E" },
  chipText: { fontSize: 13.5, color: "#2C2A24", fontWeight: "500" },
  chipTextSecili: { color: "#FFFFFF", fontWeight: "600" },
  buton: { backgroundColor: "#7A8C6E", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 32 },
  butonPasif: { opacity: 0.6 },
  butonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});