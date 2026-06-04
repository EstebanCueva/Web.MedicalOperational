import { EmptyState } from "@/components/common/EmptyState";
import { HelpCircle } from "lucide-react";

export default function Page() {
  return <EmptyState icon={HelpCircle} title="Help & Support" description="Support center prepared for documentation, FAQs, and service desk links." />;
}
