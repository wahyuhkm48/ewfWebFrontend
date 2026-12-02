import type { Metadata } from "next";
import MySchedule from "@/features/user/jadwal/MySchedule";

export const metadata: Metadata = {
  title: "Jadwal | Equityworld Futures",
  robots: { index: false },
};

export default function Page() {
  return <MySchedule />;
}