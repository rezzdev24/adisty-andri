// ===== KONFIGURASI SUPABASE =====
// URL tanpa /rest/v1/, contoh: https://abcdefgh.supabase.co
const SUPABASE_URL = "https://iaajcstqnjmhlhlyqhud.supabase.co";
// Publishable key (diawali sb_publishable_). JANGAN pakai secret/service_role.
const SUPABASE_KEY = "sb_publishable_mH6AnkEWmbH0VS-2l63aCw_fAILmFMm";

const db = window.supabase.createClient(SUPABASE_URL.trim(), SUPABASE_KEY.trim());

// Ambil 100 ucapan terbaru (termasuk status kehadiran)
async function getWishes() {
  const { data, error } = await db
    .from("wishes")
    .select("name, message, attendance, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Gagal mengambil ucapan:", error.code, error.message, error.hint);
    throw error;
  }
  return data;
}

// Simpan ucapan dan konfirmasi kehadiran
async function saveWish(wish) {
  const { error } = await db.from("wishes").insert(wish);

  if (error) {
    console.error("Gagal menyimpan ucapan:", error.code, error.message, error.hint);
    throw error;
  }
}