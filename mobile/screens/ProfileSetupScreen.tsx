import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert,
} from "react-native";
import { apiFetch } from "../lib/api";

// BM müfredatından örnek dersler. Sonra tam listeyi RAG'den çekeriz.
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

export default function ProfileSetupScreen({ onDone }: { onDone: () => void }) {
  const [ad, setAd] = useState("");
  const [sinif, setSinif] = useState<number | null>(null);
  const [guclu, setGuclu] = useState<string[]>([]);
  const [yardim, setYardim] = useState<string[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);

  // Bir dersi listeye ekle/çıkar
  const toggle = (liste: string[], setListe: (v: string[]) => void, ders: string) => {
    setListe(liste.includes(ders) ? liste.filter((d) => d !== ders) : [...liste, ders]);
  };

  const kaydet = async () => {
    if (!ad.trim()) { Alert.alert("Eksik", "Lütfen adını gir."); return; }
    if (!sinif) { Alert.alert("Eksik", "Lütfen sınıfını seç."); return; }

    setYukleniyor(true);
    try {
      const cevap = await apiFetch("/profiles/me", {
        method: "POST",
        body: JSON.stringify({
          ad: ad.trim(),
          bolum: "Bilgisayar Mühendisliği",
          sinif,
          guclu_dersler: guclu,
          yardim_dersler: yardim,
        }),
      });
      if (!cevap.ok) {
        const hata = await cevap.json();
        throw new Error(hata.detail || "Profil kaydedilemedi");
      }
      onDone();
    } catch (e: any) {
      Alert.alert("Hata", e.message || "Bir şeyler ters gitti.");
    } finally {
      setYukleniyor(false);
    }
  };

  const DersChip = ({ ders, secili, onPress }: { ders: string; secili: boolean; onPress: () => void }) => (
    <TouchableOpacity
      style={[styles.chip, secili && styles.chipSecili]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, secili && styles.chipTextSecili]}>{ders}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24, paddingTop: 70, paddingBottom: 60 }}>
      <Text style={styles.baslik}>Profilini Oluştur</Text>
      <Text style={styles.alt}>Seni doğru kişilerle eşleştirebilmemiz için birkaç bilgi.</Text>

      <Text style={styles.etiket}>Adın</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn. Umut"
        placeholderTextColor="#A8A498"
        value={ad}
        onChangeText={setAd}
      />

      <Text style={styles.etiket}>Sınıfın</Text>
      <View style={styles.sinifRow}>
        {[1, 2, 3, 4].map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.sinifBtn, sinif === s && styles.sinifBtnSecili]}
            onPress={() => setSinif(s)}
          >
            <Text style={[styles.sinifText, sinif === s && styles.sinifTextSecili]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.etiket}>Güçlü olduğun dersler</Text>
      <Text style={styles.ipucu}>Başkalarına yardım edebileceğin dersler</Text>
      <View style={styles.chipWrap}>
        {DERSLER.map((d) => (
          <DersChip key={d} ders={d} secili={guclu.includes(d)} onPress={() => toggle(guclu, setGuclu, d)} />
        ))}
      </View>

      <Text style={styles.etiket}>Yardım istediğin dersler</Text>
      <Text style={styles.ipucu}>Desteğe ihtiyacın olan dersler</Text>
      <View style={styles.chipWrap}>
        {DERSLER.map((d) => (
          <DersChip key={d} ders={d} secili={yardim.includes(d)} onPress={() => toggle(yardim, setYardim, d)} />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.buton, yukleniyor && styles.butonPasif]}
        onPress={kaydet}
        disabled={yukleniyor}
      >
        {yukleniyor ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.butonText}>Profili Kaydet</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  baslik: { fontSize: 28, fontWeight: "800", color: "#2C2A24", letterSpacing: -0.5 },
  alt: { fontSize: 15, color: "#6B6860", marginTop: 6, marginBottom: 24, lineHeight: 21 },
  etiket: { fontSize: 15, fontWeight: "700", color: "#2C2A24", marginTop: 22, marginBottom: 8 },
  ipucu: { fontSize: 13, color: "#A8A498", marginTop: -4, marginBottom: 10 },
  input: {
    backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 16, color: "#2C2A24", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)",
  },
  sinifRow: { flexDirection: "row", gap: 10 },
  sinifBtn: {
    flex: 1, backgroundColor: "#FFFFFF", borderRadius: 12, paddingVertical: 14,
    alignItems: "center", borderWidth: 1, borderColor: "rgba(44,42,36,0.1)",
  },
  sinifBtnSecili: { backgroundColor: "#7A8C6E", borderColor: "#7A8C6E" },
  sinifText: { fontSize: 17, fontWeight: "700", color: "#2C2A24" },
  sinifTextSecili: { color: "#FFFFFF" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: "#FFFFFF", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9,
    borderWidth: 1, borderColor: "rgba(44,42,36,0.1)",
  },
  chipSecili: { backgroundColor: "#7A8C6E", borderColor: "#7A8C6E" },
  chipText: { fontSize: 13.5, color: "#2C2A24", fontWeight: "500" },
  chipTextSecili: { color: "#FFFFFF", fontWeight: "600" },
  buton: { backgroundColor: "#7A8C6E", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 32 },
  butonPasif: { opacity: 0.6 },
  butonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});