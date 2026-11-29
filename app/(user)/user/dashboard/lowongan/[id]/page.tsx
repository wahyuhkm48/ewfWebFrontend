import type { Metadata } from "next";
import JobDetail from "@/features/user/lowongan/JobDetail";

export const metadata: Metadata = {
  title: "Detail Lowongan | Equityworld Futures",
  robots: { index: false },
};

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <JobDetail id={id} />;
}