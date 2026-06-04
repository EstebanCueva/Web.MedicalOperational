import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { createCrudService } from "./crud.service";

export const patientsService = createCrudService(API_ENDPOINTS.patients);
export const myPatientsService = createCrudService(API_ENDPOINTS.patients);
