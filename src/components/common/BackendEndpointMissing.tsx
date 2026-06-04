import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";

export function BackendEndpointMissing({ title, endpoint }: { title: string; endpoint?: string }) {
  return (
    <Card className="flex min-h-[320px] flex-col items-center justify-center p-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
        This frontend version uses only the endpoints shown in your Swagger. No mock data is rendered here.
        {endpoint ? ` Create the backend endpoint ${endpoint} to enable this module.` : " Create the backend endpoint to enable this module."}
      </p>
    </Card>
  );
}
