# Web.MedicalOperational

Frontend for **Core Medical Operational** using Next.js 15 App Router, TypeScript, TailwindCSS, Zustand, TanStack Query, TanStack Table, Axios, React Hook Form, Zod, shadcn-style components, Lucide React, and Recharts.

This version is connected to the Swagger endpoints you showed. It does **not** render fake CRUD data for the connected modules.

Default login values are prefilled for your backend example: `admin@medicalcore.com` / `Admin123*`.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`:

```env
NEXT_PUBLIC_API_URL=https://localhost:7088
```

## Backend endpoint map

```txt
POST   /api/auth/login
GET    /api/auth/me

GET    /api/patients
POST   /api/patients
GET    /api/patients/{id}
PUT    /api/patients/{id}
DELETE /api/patients/{id}

GET    /api/doctors
POST   /api/doctors
GET    /api/doctors/{id}
PUT    /api/doctors/{id}
DELETE /api/doctors/{id}

GET    /api/medical-appointments
POST   /api/medical-appointments
GET    /api/medical-appointments/{id}
PUT    /api/medical-appointments/{id}
DELETE /api/medical-appointments/{id}

GET    /api/medical-procedures
POST   /api/medical-procedures
GET    /api/medical-procedures/{id}
PUT    /api/medical-procedures/{id}
DELETE /api/medical-procedures/{id}

GET    /api/medical-rooms
POST   /api/medical-rooms
GET    /api/medical-rooms/{id}
PUT    /api/medical-rooms/{id}
DELETE /api/medical-rooms/{id}

POST   /api/operational-compatibility/analyze
POST   /api/operational-compatibility/analyze-demo
```

## Important notes

- `Appointments` now uses `/api/medical-appointments`, not `/api/appointments`.
- `Rooms` now uses `/api/medical-rooms`, not `/api/rooms`.
- `Procedures` now uses `/api/medical-procedures`, not `/api/procedures`.
- `Operational Compatibility` normalizes your backend response where totals are returned at the root level, for example `totalAppointmentsAnalyzed`.
- `Supplies`, `Users & Roles`, and `Reports` were removed from the sidebar because they were not present in your Swagger screenshots. Their routes show a clear “endpoint not available” message instead of mock data.

## CORS reminder

Your backend must allow the frontend origin:

```csharp
.WithOrigins("http://localhost:3000", "http://localhost:3001")
.AllowAnyHeader()
.AllowAnyMethod();
```

And the middleware order should be:

```csharp
app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```
