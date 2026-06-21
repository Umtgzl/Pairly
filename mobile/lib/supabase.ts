import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Bunları kendi Supabase projenden al (config.ts'teki URL + publishable key).
const SUPABASE_URL = "https://smcddwubjhrlckgihsic.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_DS6iQgF6f68IlxR3mWVA1A_uR2DZ5ac";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,        // oturumu telefonda sakla (her açışta tekrar giriş yok)
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,    // mobilde URL yok
  },
});