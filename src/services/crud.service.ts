import { api } from "./api";
import { unwrapItem, unwrapList, type ApiRecord } from "@/lib/api-utils";

export interface CrudService<T extends ApiRecord = ApiRecord> {
  getAll: () => Promise<T[]>;
  getById: (id: string | number) => Promise<T>;
  create: (payload: Partial<T>) => Promise<T>;
  update: (id: string | number, payload: Partial<T>) => Promise<T>;
  remove: (id: string | number) => Promise<void>;
}

export function createCrudService<T extends ApiRecord = ApiRecord>(endpoint: string): CrudService<T> {
  return {
    async getAll() {
      const { data } = await api.get(endpoint);
      return unwrapList<T>(data);
    },
    async getById(id) {
      const { data } = await api.get(`${endpoint}/${id}`);
      return unwrapItem<T>(data);
    },
    async create(payload) {
      const { data } = await api.post(endpoint, payload);
      return unwrapItem<T>(data);
    },
    async update(id, payload) {
      const { data } = await api.put(`${endpoint}/${id}`, { ...payload, id });
      return unwrapItem<T>(data);
    },
    async remove(id) {
      await api.delete(`${endpoint}/${id}`);
    }
  };
}
