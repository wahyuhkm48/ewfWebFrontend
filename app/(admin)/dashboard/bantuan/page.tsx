import HelpCenter from "@/features/shared/help/HelpCenter";
import { adminHelp } from "@/features/shared/help/adminHelp";

export default function Page() {
  return <HelpCenter content={adminHelp} />;
}