import { createCrudService } from "./crud.service";

// Swagger screenshot does not currently expose reports CRUD.
// This service is intentionally not used by navigation until the backend adds the endpoint.
export const reportsService = createCrudService("/api/reports");
