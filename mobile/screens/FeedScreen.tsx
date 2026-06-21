import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Dimensions, TouchableOpacity,
} from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { API_URL } from "../config";

const { width, height } = Dimensions.get("window");

// Arka plan ışık lekeleri — kartların buzlu camından hafifçe sızar
function ArkaPlan() {
  const blobs = [
    { top: height * 0.02, left: width * 0.5, size: 280, tint: "#9CAE8C", opacity: 0.10 },
    { top: height * 0.3, left: -70, size: 300, tint: "#B7C4A8", opacity: 0.12 },
    { top: height * 0.55, left: width * 0.55, size: 320, tint: "#9CAE8C", opacity: 0.10 },
    { top: height * 0.8, left: width * 0.1, size: 260, tint: "#C4B79A", opacity: 0.10 },
  ];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {blobs.map((b, i) => (
        <View key={i} style={{ position: "absolute", top: b.top, left: b.left, width: b.size, height: b.size }}>
          {Array.from({ length: 5 }).map((_, j) => {
            const s = b.size * (1 - j * 0.16);
            return (
              <View key={j} style={{
                position: "absolute", top: (b.size - s) / 2, left: (b.size - s) / 2,
                width: s, height: s, borderRadius: s / 2, backgroundColor: b.tint, opacity: b.opacity,
              }} />
            );
          })}
        </View>
      ))}
    </View>
  );
}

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
  const aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const saat = d.getHours().toString().padStart(2, "0");
  const dakika = d.getMinutes().toString().padStart(2, "0");
  return `${d.getDate()} ${aylar[d.getMonth()]} · ${saat}:${dakika}`;
}

function TalepKarti({ talep }: { talep: Talep }) {
  const yardim = talep.tip === "yardim";
  const rozetRenk = yardim ? "#B86A3E" : "#5F7050";

  return (
    <BlurView intensity={40} tint="light" style={[styles.card, talep.suresi_gecti && styles.cardGecti]}>
      <View style={styles.cardTop}>
        <View style={styles.rozetWrap}>
          <Text style={[styles.rozetText, { color: rozetRenk }]}>
            {yardim ? "Yardıma İhtiyacım Var" : "Çalışma Arkadaşı Arıyorum"}
          </Text>
        </View>
        {talep.suresi_gecti && <Text style={styles.gectiText}>Süresi geçti</Text>}
      </View>

      <Text style={styles.ders}>{talep.ders}</Text>
      {talep.konu ? <Text style={styles.konu}>{talep.konu}</Text> : null}

      <View style={styles.ayrac} />

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={14} color="#6B6860" />
          <Text style={styles.metaText}>{talep.yer}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="clock" size={14} color="#6B6860" />
          <Text style={styles.metaText}>{tarihFormatla(talep.zaman)}</Text>
        </View>
      </View>

      {talep.not_metni ? <Text style={styles.not}>"{talep.not_metni}"</Text> : null}
    </BlurView>
  );
}

export default function FeedScreen({ onTalepSec }: { onTalepSec?: (talep: Talep) => void }) {
  const [talepler, setTalepler] = useState<Talep[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [yenileniyor, setYenileniyor] = useState(false);

  const verileriGetir = useCallback(async () => {
    try {
      setHata(null);
      const cevap = await fetch(`${API_URL}/requests`);
      if (!cevap.ok) throw new Error("Sunucu hatası");
      setTalepler(await cevap.json());
    } catch {
      setHata("Talepler yüklenemedi. Bağlantını kontrol et.");
    } finally {
      setYukleniyor(false);
      setYenileniyor(false);
    }
  }, []);

  useEffect(() => { verileriGetir(); }, [verileriGetir]);

  const elleYenile = () => { setYenileniyor(true); verileriGetir(); };

  if (yukleniyor) {
    return (
      <View style={styles.merkez}>
        <ArkaPlan />
        <ActivityIndicator size="large" color="#7A8C6E" />
      </View>
    );
  }
  if (hata) {
    return (
      <View style={styles.merkez}>
        <ArkaPlan />
        <Text style={styles.hataBaslik}>Bir şeyler ters gitti</Text>
        <Text style={styles.hataAlt}>{hata}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ArkaPlan />
      <Text style={styles.ustBaslik}>Açık Talepler</Text>
      <Text style={styles.ustAlt}>Birlikte çalışacak birini bul</Text>
      <FlatList
        data={talepler}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.7} onPress={() => onTalepSec?.(item)}>
            <TalepKarti talep={item} />
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 32, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={yenileniyor} onRefresh={elleYenile} tintColor="#7A8C6E" />}
        ListEmptyComponent={<Text style={styles.bos}>Henüz açık talep yok.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F4EE", paddingHorizontal: 18, paddingTop: 64 },
  merkez: { flex: 1, backgroundColor: "#F7F4EE", alignItems: "center", justifyContent: "center", padding: 24 },
  ustBaslik: { fontSize: 30, fontWeight: "800", color: "#2C2A24", letterSpacing: -0.5 },
  ustAlt: { fontSize: 15, color: "#6B6860", marginTop: 2, marginBottom: 8 },

  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  cardGecti: { opacity: 0.5 },

  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rozetWrap: { flexDirection: "row", alignItems: "center" },
  rozetText: { fontSize: 12, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
  gectiText: { color: "#A84B4B", fontSize: 12, fontWeight: "600" },

  ders: { fontSize: 20, fontWeight: "800", color: "#2C2A24", marginTop: 12, letterSpacing: -0.3 },
  konu: { fontSize: 14.5, color: "#6B6860", marginTop: 3, lineHeight: 20 },

  ayrac: { height: 1, backgroundColor: "rgba(44,42,36,0.08)", marginVertical: 14 },

  meta: { flexDirection: "row", gap: 18 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 13, color: "#6B6860", fontWeight: "500" },

  not: { fontSize: 14, color: "#2C2A24", marginTop: 12, fontStyle: "italic", lineHeight: 20, opacity: 0.85 },
  bos: { textAlign: "center", color: "#6B6860", marginTop: 40 },
  hataBaslik: { fontSize: 18, fontWeight: "800", color: "#2C2A24" },
  hataAlt: { fontSize: 14, color: "#6B6860", marginTop: 6, textAlign: "center" },
});