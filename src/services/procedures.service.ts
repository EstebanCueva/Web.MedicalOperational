import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { createCrudService } from "./crud.service";

export const proceduresService = createCrudService(API_ENDPOINTS.medicalProcedures);
