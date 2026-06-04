import { Inbox } from "lucide-react";
import { Card } from "@/components/ui/card";

export function EmptyState({ title = "No data found", description = "There is nothing to display yet.", icon: Icon = Inbox, action }: { title?: string; description?: string; icon?: React.ElementType; action?: React.ReactNode }) {
  return (
    <Card className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Icon className="h-7 w-7" />
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </Card>
  );
}
