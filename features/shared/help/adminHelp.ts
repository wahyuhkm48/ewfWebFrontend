import type { HelpContent } from "./types";

export const adminHelp: HelpContent = {
  title: "Pusat Bantuan Admin",
  description: "Panduan pengelolaan sistem dan penyelesaian masalah.",
  contact: { label: "Kirim email dukungan", href: "mailto:info@ewfpro.com" },
  articles: [
    { id: "lowongan", category: "Lowongan", title: "Mengelola lowongan", summary: "Menambah dan menutup lowongan.", steps: ["Buka menu Lowongan, lalu tambah lowongan.", "Isi posisi, tipe, kuota, tenggat, dan dokumen wajib.", "Nonaktifkan lowongan untuk menutupnya lebih awal."] },
    { id: "pelamar", category: "Pelamar", title: "Memproses pelamar", summary: "Mengubah status seleksi.", steps: ["Buka detail pelamar dan periksa dokumennya.", "Pindahkan Baru Masuk ke Screening atau Ditolak.", "Status Interview terisi otomatis saat jadwal dibuat.", "Untuk pelamar dari akun user, admin hanya mengelola status dan catatan."] },
    { id: "interview", category: "Interview", title: "Mengatur jadwal interview", summary: "Menjadwalkan, membatalkan, dan menyelesaikan.", steps: ["Buka Jadwal Interview dan pilih pelamar di antrean.", "Isi tanggal, waktu, durasi, mode, dan lokasi.", "Jika dibatalkan, pelamar kembali ke Screening."] },
    { id: "laporan", category: "Laporan", title: "Laporan dan Audit Log", summary: "Memantau dan mengekspor data.", steps: ["Pilih filter dan periode.", "Periksa data di tabel.", "Tekan tombol ekspor untuk mengunduh."] },
    { id: "masalah-akses", category: "Troubleshooting", title: "Admin atau user tidak bisa masuk", summary: "Penyebab: data salah, terlalu banyak percobaan, atau server tidak terjangkau.", steps: ["Periksa email dan kata sandi.", "Setelah beberapa kali gagal, tunggu satu menit.", "Cek Audit Log untuk percobaan masuk yang gagal.", "Jika masih gagal, hubungi pengelola teknis."] },
    { id: "masalah-data", category: "Troubleshooting", title: "Data tidak tampil atau ekspor gagal", summary: "Penyebab: filter terlalu sempit, sesi berakhir, atau gangguan server.", steps: ["Reset filter lalu muat ulang halaman.", "Keluar dan masuk kembali.", "Coba ekspor dengan periode lebih pendek.", "Catat pesan error dan waktunya, lalu laporkan."] },
  ],
  faqs: [
    { q: "Bagaimana melihat aktivitas mencurigakan?", a: "Buka Audit Log, pilih aktivitas login dan status gagal." },
    { q: "Mengapa aktivitas lama tidak ada di Audit Log?", a: "Pencatatan dimulai sejak fitur Audit Log dipasang." },
    { q: "Bisakah menambah admin dari aplikasi?", a: "Belum. Hubungi pengelola teknis." },
  ],
};