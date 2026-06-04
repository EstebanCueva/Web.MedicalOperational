import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { createCrudService } from "./crud.service";

export const doctorsService = createCrudService(API_ENDPOINTS.doctors);
