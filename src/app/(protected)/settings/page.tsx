import { EmptyState } from "@/components/common/EmptyState";
import { Settings } from "lucide-react";

export default function Page() {
  return <EmptyState icon={Settings} title="Settings" description="System settings module prepared for future backend integration." />;
}
