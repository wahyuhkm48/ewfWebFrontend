import type { Metadata } from "next";
import JobBoard from "@/features/user/lowongan/JobBoard";

export const metadata: Metadata = {
  title: "Lowongan | Equityworld Futures",
  robots: { index: false },
};

export default function Page() {
  return <JobBoard />;
}