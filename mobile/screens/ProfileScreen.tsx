import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { apiFetch } from "../lib/api";
import { supabase } from "../lib/supabase";

type Profil = {
  ad: string;
  bolum: string;
  sinif: number;
  guclu_dersler: string[];
  yardim_dersler: string[];
};

export default function ProfileScreen({
  girisli, onGirisGerek, onCikis,
}: {
  girisli: boolean;
  onGirisGerek: () => void;
  onCikis: () => void;
}) {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    if (!girisli) { setYukleniyor(false); return; }
    apiFetch("/profiles/me")
      .then(async (c) => { if (c.ok) setProfil(await c.json()); })
      .catch(() => {})
      .finally(() => setYukleniyor(false));
  }, [girisli]);

  const cikisYap = () => {
    Alert.alert("Çıkış Yap", "Hesabından çıkmak istediğine emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Çıkış Yap", style: "destructive",
        onPress: async () => { await supabase.auth.signOut(); onCikis(); },
      },
    ]);
  };

  if (!girisli) {
    return (
      <View style={styles.bosDurum}>
        <Feather name="user" size={48} color="#C9C5B8" />
        <Text style={styles.bosBaslik}>Henüz giriş yapmadın</Text>
        <Text style={styles.bosAlt}>Profilini oluşturmak ve talep açmak için giriş yap.</Text>
        <TouchableOpacity style={styles.girisBtn} onPress={onGirisGerek}>
          <Text style={styles.girisBtnText}>Giriş Yap</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (yukleniyor) {
    return <View style={styles.merkez}><ActivityIndicator size="large" color="#7A8C6E" /></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24, paddingTop: 70 }}>
      <View style={styles.avatar}>
        <Text style={styles.avatarHarf}>{profil?.ad?.charAt(0).toUpperCase() || "?"}</Text>
      </View>
      <Text style={styles.ad}>{profil?.ad}</Text>
      <Text style={styles.bolum}>{profil?.bolum} · {profil?.sinif}. sınıf</Text>

      <View style={styles.kutu}>
        <Text style={styles.kutuBaslik}>Güçlü olduğum dersler</Text>
        {profil?.guclu_dersler?.length ? (
          <View style={styles.chipWrap}>
            {profil.guclu_dersler.map((d) => (
              <View key={d} style={styles.chip}><Text style={styles.chipText}>{d}</Text></View>
            ))}
          </View>
        ) : <Text style={styles.bos}>Eklenmemiş</Text>}
      </View>

      <View style={styles.kutu}>
        <Text style={styles.kutuBaslik}>Yardım istediğim dersler</Text>
        {profil?.yardim_dersler?.length ? (
          <View style={styles.chipWrap}>
            {profil.yardim_dersler.map((d) => (
              <View key={d} style={[styles.chip, styles.chipYardim]}><Text style={[styles.chipText, styles.chipYardimText]}>{d}</Text></View>
            ))}
          </View>
        ) : <Text style={styles.bos}>Eklenmemiş</Text>}
      </View>

      <TouchableOpacity style={styles.cikisBtn} onPress={cikisYap}>
        <Feather name="log-out" size={18} color="#A84B4B" />
        <Text style={styles.cikisText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE" },
  merkez: { flex: 1, backgroundColor: "#F7F4EE", alignItems: "center", justifyContent: "center" },
  bosDurum: { flex: 1, backgroundColor: "#F7F4EE", alignItems: "center", justifyContent: "center", padding: 32 },
  bosBaslik: { fontSize: 19, fontWeight: "800", color: "#2C2A24", marginTop: 16 },
  bosAlt: { fontSize: 14.5, color: "#6B6860", marginTop: 6, textAlign: "center", lineHeight: 21 },
  girisBtn: { backgroundColor: "#7A8C6E", borderRadius: 12, paddingHorizontal: 36, paddingVertical: 14, marginTop: 24 },
  girisBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: "#7A8C6E", alignItems: "center", justifyContent: "center" },
  avatarHarf: { color: "#FFFFFF", fontSize: 32, fontWeight: "800" },
  ad: { fontSize: 26, fontWeight: "800", color: "#2C2A24", marginTop: 14, letterSpacing: -0.5 },
  bolum: { fontSize: 15, color: "#6B6860", marginTop: 3 },
  kutu: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 18, marginTop: 20, borderWidth: 1, borderColor: "rgba(44,42,36,0.06)" },
  kutuBaslik: { fontSize: 14, fontWeight: "700", color: "#2C2A24", marginBottom: 12 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: "#EEF1E9", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { fontSize: 13, color: "#5F7050", fontWeight: "600" },
  chipYardim: { backgroundColor: "#F5E9E0" },
  chipYardimText: { color: "#B86A3E" },
  bos: { fontSize: 14, color: "#A8A498" },
  cikisBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 28, paddingVertical: 14 },
  cikisText: { color: "#A84B4B", fontSize: 16, fontWeight: "700" },
});