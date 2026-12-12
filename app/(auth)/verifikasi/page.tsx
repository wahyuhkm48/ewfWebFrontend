import type { Metadata } from "next";
import VerifyForm from "@/features/auth/components/VerifyForm";

export const metadata: Metadata = {
  title: "Verifikasi Email | Equityworld Futures",
  robots: { index: false },
};

export default function Page() {
  return <VerifyForm />;
}