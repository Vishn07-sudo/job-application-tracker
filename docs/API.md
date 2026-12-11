# REST API reference

Base URL during local development: `http://localhost:5000/api`

All request and response bodies use JSON.

## Health check

`GET /api/health`

Example response:

```json
{
  "success": true,
  "message": "Job Tracker API is running."
}
```

## Job object

```json
{
  "_id": "MongoDB-generated-id",
  "company": "Frigga Cloud",
  "role": "Software Developer Intern",
  "location": "Bangalore / Remote",
  "status": "Applied",
  "appliedDate": "2026-12-11T00:00:00.000Z",
  "notes": "Submitted the technical assessment.",
  "createdAt": "2026-12-11T00:00:00.000Z",
  "updatedAt": "2026-12-11T00:00:00.000Z"
}
```

Allowed statuses: `Applied`, `Interview`, `Selected`, `Rejected`.

## Endpoints

### List applications

`GET /jobs`

Optional query parameters:

- `status=Interview` — restrict results to a status. Omit it or use `status=All` for all statuses.
- `search=Java` — search company, role, and location text.

Success response shape:

```json
{
  "success": true,
  "count": 1,
  "data": []
}
```

### Get one application

`GET /jobs/:id`

Returns `{ "success": true, "data": { ... } }`. Invalid IDs return `400`; missing records return `404`.

### Create an application

`POST /jobs`

Required fields: `company`, `role`.

Optional fields: `location`, `status`, `appliedDate`, `notes`.

Example request:

```json
{
  "company": "Frigga Cloud",
  "role": "Software Developer Intern",
  "location": "Bangalore / Remote",
  "status": "Applied",
  "appliedDate": "2026-12-11",
  "notes": "Technical assessment received."
}
```

Returns `201 Created` with the new record.

### Update an application

`PUT /jobs/:id`

Send one or more allowed fields. Example:

```json
{
  "status": "Interview",
  "notes": "Technical discussion scheduled."
}
```

Returns the updated record. Invalid payloads return `400`; missing records return `404`.

### Delete an application

`DELETE /jobs/:id`

Returns:

```json
{
  "success": true,
  "message": "Job application deleted."
}
```

## Error response shape

```json
{
  "success": false,
  "message": "Company name is required."
}
```

Common HTTP statuses: `400` invalid input or ID, `404` route or record not found, `409` duplicate-key conflict, and `500` unexpected server error.
