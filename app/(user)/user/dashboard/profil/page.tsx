import type { Metadata } from "next";
import ProfilePage from "@/features/user/profil/ProfilePage";

export const metadata: Metadata = {
  title: "Profil & Dokumen | Equityworld Futures",
  robots: { index: false },
};

export default function Page() {
  return <ProfilePage />;
}