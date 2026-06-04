import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 p-6">
      <div className="grid w-full max-w-3xl gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
