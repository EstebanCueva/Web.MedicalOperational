import { createCrudService } from "./crud.service";

// Swagger screenshot does not currently expose supplies CRUD.
// This service is intentionally not used by navigation until the backend adds the endpoint.
export const suppliesService = createCrudService("/api/medical-supplies");
