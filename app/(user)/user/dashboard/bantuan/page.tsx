import HelpCenter from "@/features/shared/help/HelpCenter";
import { userHelp } from "@/features/shared/help/userHelp";

export default function Page() {
  return <HelpCenter content={userHelp} />;
}