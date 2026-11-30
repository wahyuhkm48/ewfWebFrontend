import type { Metadata } from "next";
import MyApplications from "@/features/user/lamaran/MyApplications";

export const metadata: Metadata = {
  title: "Lamaran Saya | Equityworld Futures",
  robots: { index: false },
};

export default function Page() {
  return <MyApplications />;
}