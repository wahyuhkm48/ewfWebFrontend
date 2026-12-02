import type { Metadata } from "next";
import JadwalBoard from "@/features/admin/jadwal/JadwalBoard";

export const metadata: Metadata = {
  title: "Jadwal Interview | Admin",
  robots: { index: false },
};

export default function Page() {
  return <JadwalBoard />;
}