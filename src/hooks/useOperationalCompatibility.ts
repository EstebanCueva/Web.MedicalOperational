import { useMutation } from "@tanstack/react-query";
import { operationalCompatibilityService } from "@/services/operationalCompatibility.service";
import type { OperationalCompatibilityRequest } from "@/types/operationalCompatibility";
import { toast } from "sonner";

export function useOperationalCompatibilityAnalysis() {
  return useMutation({
    mutationFn: (payload: OperationalCompatibilityRequest) => operationalCompatibilityService.analyze(payload),
    onSuccess: () => toast.success("Analysis completed")
  });
}
