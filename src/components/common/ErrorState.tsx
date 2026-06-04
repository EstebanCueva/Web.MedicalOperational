import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ErrorState({ title = "Unable to load data", message = "Please try again.", onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <Card className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      {onRetry ? <Button className="mt-6" onClick={onRetry}>Try again</Button> : null}
    </Card>
  );
}
