import InquiryWizard from "../../components/inquiry/InquiryWizard";
import { isTelegramConfigured } from "../../lib/telegram";

export const metadata = {
  title: "Start a Project – Yosef Kebede",
  description: "Tell Yosef about your project: video, design, apps, websites or social media.",
};

// Read server environment at request time so deployment env vars are honoured.
export const dynamic = "force-dynamic";

export default function InquiryPage() {
  return <InquiryWizard telegramConfigured={isTelegramConfigured()} />;
}
