import { API_ENDPOINTS } from "@/constants/api-endpoints";
import { createCrudService } from "./crud.service";

export const roomsService = createCrudService(API_ENDPOINTS.medicalRooms);
