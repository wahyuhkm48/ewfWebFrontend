import { WHATSAPP_URL } from "@/lib/contact";
import type { HelpContent } from "./types";

export const userHelp: HelpContent = {
  title: "Pusat Bantuan",
  description: "Temukan panduan dan jawaban untuk menggunakan aplikasi.",
  contact: { label: "Hubungi kami lewat WhatsApp", href: WHATSAPP_URL },
  articles: [
    { id: "daftar", category: "Akun", title: "Daftar dan masuk", summary: "Membuat akun dan masuk ke Member Area.", steps: ["Buka halaman Daftar, isi email dan kata sandi.", "Kata sandi minimal 8 karakter dan berisi huruf serta angka.", "Untuk berikutnya, gunakan halaman Masuk."] },
    { id: "profil", category: "Profil", title: "Melengkapi profil dan dokumen", summary: "Syarat sebelum bisa melamar.", steps: ["Buka menu Profil & Dokumen.", "Isi data diri, lalu simpan.", "Unggah dokumen berformat PDF, JPG, atau PNG, maksimal 4 MB.", "Periksa daftar kelengkapan sampai semua yang wajib terpenuhi."] },
    { id: "melamar", category: "Lamaran", title: "Melamar lowongan", summary: "Mengirim lamaran ke posisi yang dibuka.", steps: ["Buka menu Lowongan dan pilih posisi.", "Cek dokumen yang diminta. CV selalu wajib.", "Tulis pengantar bila perlu, lalu kirim.", "Satu posisi hanya bisa dilamar satu kali."] },
    { id: "status", category: "Lamaran", title: "Membaca status lamaran", summary: "Arti setiap tahap seleksi.", steps: ["Terkirim: menunggu ditinjau.", "Sedang ditinjau: profil dan dokumen diperiksa.", "Tahap interview: jadwal muncul di menu Jadwal.", "Diterima atau Belum berhasil: keputusan akhir."] },
  ],
  faqs: [
    { q: "Mengapa saya tidak bisa melamar?", a: "Periksa pesan yang muncul. Biasanya profil atau dokumen belum lengkap, kuota penuh, lowongan sudah ditutup, atau posisi itu sudah Anda lamar." },
    { q: "Di mana jadwal interview saya?", a: "Di menu Jadwal, setelah admin menjadwalkannya." },
    { q: "Mengapa saya diminta masuk lagi?", a: "Sesi berakhir setelah beberapa hari. Silakan masuk kembali." },
    { q: "Bisakah saya mengganti kata sandi?", a: "Fitur ganti kata sandi belum tersedia. Silakan hubungi kami." },
  ],
};