import React, { useEffect, useRef, useState } from "react";
import { View, Animated, StyleSheet, Dimensions, Text, PanResponder, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import PairlyLogo from "./components/PairlyLogo";
import FeedScreen from "./screens/FeedScreen";
import LoginScreen from "./screens/LoginScreen";
import VerifyScreen from "./screens/VerifyScreen";
import ProfileSetupScreen from "./screens/ProfileSetupScreen";
import CreateRequestScreen from "./screens/CreateRequestScreen";
import RequestDetailScreen from "./screens/RequestDetailScreen";
import AdvisorScreen from "./screens/AdvisorScreen";
import ProfileScreen from "./screens/ProfileScreen";
import { supabase } from "./lib/supabase";
import { apiFetch } from "./lib/api";

const { width, height } = Dimensions.get("window");

type Talep = {
  id: string; tip: "birlikte" | "yardim"; ders: string; konu: string | null;
  yer: string; zaman: string; not_metni: string | null; durum: string; suresi_gecti: boolean;
};

type Sekme = "feed" | "advisor" | "profile";

function SoftBlob({ top, left, size, tint }: { top: number; left: number; size: number; tint: string }) {
  return (
    <View style={{ position: "absolute", top, left, width: size, height: size }}>
      {Array.from({ length: 5 }).map((_, i) => {
        const s = size * (1 - i * 0.16);
        return (
          <View key={i} style={{
            position: "absolute", top: (size - s) / 2, left: (size - s) / 2,
            width: s, height: s, borderRadius: s / 2, backgroundColor: tint, opacity: 0.06,
          }} />
        );
      })}
    </View>
  );
}

const blobs = [
  { top: height * 0.05, left: width * 0.05, size: 260, tint: "#9CAE8C" },
  { top: height * 0.12, left: width * 0.55, size: 320, tint: "#B7C4A8" },
  { top: height * 0.6, left: -60, size: 300, tint: "#9CAE8C" },
  { top: height * 0.68, left: width * 0.45, size: 340, tint: "#B7C4A8" },
  { top: height * 0.82, left: width * 0.15, size: 240, tint: "#9CAE8C" },
];

function Splash({ onEnter }: { onEnter: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const arrowY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 1600, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 30, useNativeDriver: true }),
    ]).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(arrowY, { toValue: -10, duration: 700, useNativeDriver: true }),
        Animated.timing(arrowY, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy < -10,
      onPanResponderRelease: (_, g) => { if (g.dy < -80) onEnter(); },
    })
  ).current;

  return (
    <View style={styles.splash} {...pan.panHandlers}>
      <LinearGradient colors={["#7A8C6E", "#6B7D60"]} style={StyleSheet.absoluteFill} />
      {blobs.map((b, i) => <SoftBlob key={i} {...b} />)}
      <Animated.View style={{ opacity, transform: [{ scale }] }}>
        <PairlyLogo width={260} height={139} color="#FFFFFF" />
      </Animated.View>
      <View style={styles.hintWrap}>
        <Animated.Text style={[styles.arrow, { transform: [{ translateY: arrowY }] }]}>⌃</Animated.Text>
        <Text style={styles.hintText}>Başlamak için yukarı kaydır</Text>
      </View>
    </View>
  );
}

function AuthFlow({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const [adim, setAdim] = useState<"login" | "verify">("login");
  const [email, setEmail] = useState("");

  if (adim === "login") {
    return (
      <View style={{ flex: 1 }}>
        <TouchableOpacity onPress={onClose} style={styles.kapat}>
          <Text style={styles.kapatText}>✕</Text>
        </TouchableOpacity>
        <LoginScreen onCodeSent={(e) => { setEmail(e); setAdim("verify"); }} />
      </View>
    );
  }
  return <VerifyScreen email={email} onVerified={onDone} onBack={() => setAdim("login")} />;
}

function TabBar({ aktif, setAktif }: { aktif: Sekme; setAktif: (s: Sekme) => void }) {
  const sekmeler: { key: Sekme; ikon: any; etiket: string }[] = [
    { key: "feed", ikon: "grid", etiket: "Talepler" },
    { key: "advisor", ikon: "message-circle", etiket: "ErüAsistan" },
    { key: "profile", ikon: "user", etiket: "Profil" },
  ];
  return (
    <View style={styles.tabBar}>
      {sekmeler.map((s) => {
        const secili = aktif === s.key;
        return (
          <TouchableOpacity key={s.key} style={styles.tabItem} onPress={() => setAktif(s.key)} activeOpacity={0.7}>
            <Feather name={s.ikon} size={22} color={secili ? "#7A8C6E" : "#A8A498"} />
            <Text style={[styles.tabText, { color: secili ? "#7A8C6E" : "#A8A498" }]}>{s.etiket}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [aktifSekme, setAktifSekme] = useState<Sekme>("feed");
  const [authAcik, setAuthAcik] = useState(false);
  const [createAcik, setCreateAcik] = useState(false);
  const [secilenTalep, setSecilenTalep] = useState<Talep | null>(null);
  const [girisli, setGirisli] = useState(false);
  const [profilVar, setProfilVar] = useState<boolean | null>(null);
  const [feedKey, setFeedKey] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setGirisli(true);
    });
  }, []);

  useEffect(() => {
    if (!girisli) { setProfilVar(null); return; }
    apiFetch("/profiles/me")
      .then((cevap) => setProfilVar(cevap.ok))
      .catch(() => setProfilVar(false));
  }, [girisli]);

  const enter = () => {
    Animated.timing(slide, { toValue: -height, duration: 600, useNativeDriver: true })
      .start(() => setEntered(true));
  };

  const talepOlusturuldu = () => {
    setCreateAcik(false);
    setFeedKey((k) => k + 1);
  };

  const girisliVeProfilli = girisli && profilVar === true;

  // Giriş yapılmış ama profil yoksa, her şeyin önünde profil kurulumu göster
  const profilKurulumGerek = girisli && profilVar === false;

  return (
    <View style={{ flex: 1 }}>
      {/* Aktif sekme içeriği */}
      <View style={{ flex: 1 }}>
        {profilKurulumGerek ? (
          <ProfileSetupScreen onDone={() => setProfilVar(true)} />
        ) : (
          <>
            {aktifSekme === "feed" && (
              <View style={{ flex: 1 }}>
                <FeedScreen key={feedKey} onTalepSec={(t) => setSecilenTalep(t)} />
                {girisliVeProfilli && (
                  <TouchableOpacity style={styles.olusturButon} onPress={() => setCreateAcik(true)}>
                    <Text style={styles.olusturButonText}>+  Talep Oluştur</Text>
                  </TouchableOpacity>
                )}
                {!girisli && (
                  <TouchableOpacity style={styles.olusturButon} onPress={() => setAuthAcik(true)}>
                    <Text style={styles.olusturButonText}>Giriş Yap</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {aktifSekme === "advisor" && <AdvisorScreen onClose={() => setAktifSekme("feed")} />}

            {aktifSekme === "profile" && (
              <ProfileScreen
                girisli={girisli}
                onGirisGerek={() => setAuthAcik(true)}
                onCikis={() => { setGirisli(false); setProfilVar(null); setAktifSekme("feed"); }}
              />
            )}
          </>
        )}
      </View>

      {/* Alt panel — profil kurulumu sırasında gizli */}
      {!profilKurulumGerek && <TabBar aktif={aktifSekme} setAktif={setAktifSekme} />}

      {/* Talep detay */}
      {secilenTalep && (
        <View style={StyleSheet.absoluteFill}>
          <RequestDetailScreen
            talep={secilenTalep}
            girisli={girisli}
            onClose={() => setSecilenTalep(null)}
            onKatildi={() => setSecilenTalep(null)}
            onGirisGerek={() => { setSecilenTalep(null); setAuthAcik(true); }}
          />
        </View>
      )}

      {/* Giriş akışı */}
      {authAcik && (
        <View style={StyleSheet.absoluteFill}>
          <AuthFlow onClose={() => setAuthAcik(false)} onDone={() => { setGirisli(true); setAuthAcik(false); }} />
        </View>
      )}

      {/* Talep oluştur */}
      {createAcik && (
        <View style={StyleSheet.absoluteFill}>
          <CreateRequestScreen onClose={() => setCreateAcik(false)} onDone={talepOlusturuldu} />
        </View>
      )}

      {/* Splash */}
      {!entered && (
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: slide }] }]}>
          <Splash onEnter={enter} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: "center", justifyContent: "center" },
  hintWrap: { position: "absolute", bottom: 60, alignItems: "center" },
  arrow: { color: "#FFFFFF", fontSize: 34, fontWeight: "700", lineHeight: 34 },
  hintText: { color: "rgba(255,255,255,0.85)", fontSize: 14, marginTop: 4, fontWeight: "600" },

  tabBar: {
    flexDirection: "row", backgroundColor: "#FFFFFF",
    borderTopWidth: 1, borderTopColor: "rgba(44,42,36,0.08)",
    paddingTop: 10, paddingBottom: 28,
  },
  tabItem: { flex: 1, alignItems: "center", gap: 3 },
  tabText: { fontSize: 11, fontWeight: "600" },

  olusturButon: {
    position: "absolute", bottom: 24, alignSelf: "center",
    backgroundColor: "#7A8C6E", paddingHorizontal: 36, paddingVertical: 15,
    borderRadius: 30, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  olusturButonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },

  kapat: { position: "absolute", top: 58, right: 24, zIndex: 10 },
  kapatText: { fontSize: 22, color: "#6B6860", fontWeight: "600" },
});