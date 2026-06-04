import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createCrudService } from "@/services/crud.service";
import type { ResourceConfig } from "@/types/resource";
import { getRecordId, type ApiRecord } from "@/lib/api-utils";

export function useCrudResource(config: ResourceConfig) {
  const service = createCrudService(config.endpoint);
  return useQuery({
    queryKey: config.queryKey,
    queryFn: service.getAll
  });
}

export function useCreateResource(config: ResourceConfig) {
  const queryClient = useQueryClient();
  const service = createCrudService(config.endpoint);
  return useMutation({
    mutationFn: (payload: ApiRecord) => service.create(config.getPayload ? config.getPayload(payload, "create") : payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: config.queryKey });
      toast.success(`${config.title} record created`);
    }
  });
}

export function useUpdateResource(config: ResourceConfig) {
  const queryClient = useQueryClient();
  const service = createCrudService(config.endpoint);
  return useMutation({
    mutationFn: ({ original, values }: { original: ApiRecord; values: ApiRecord }) => {
      const id = getRecordId(original);
      const payload = config.getPayload ? config.getPayload(values, "edit", original) : values;
      return service.update(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: config.queryKey });
      toast.success(`${config.title} record updated`);
    }
  });
}

export function useDeleteResource(config: ResourceConfig) {
  const queryClient = useQueryClient();
  const service = createCrudService(config.endpoint);
  return useMutation({
    mutationFn: (record: ApiRecord) => service.remove(getRecordId(record)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: config.queryKey });
      toast.success(`${config.title} record deleted`);
    }
  });
}
