"use client";

import { ErrorState } from "@/components/common/ErrorState";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState title="Something went wrong" message="The page could not be loaded." onRetry={reset} />;
}
