import { Card } from "@/components/ui/card";

export function FilterCard({ children }: { children: React.ReactNode }) {
  return <Card className="mb-6 p-5">{children}</Card>;
}
