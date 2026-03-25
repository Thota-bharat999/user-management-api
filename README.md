# 🧑‍💼 User Management REST API

**BuyerForeSight — Backend Engineer Assessment**  
Built with **pure Node.js** (zero external dependencies) using the built-in `http`, `url`, and `crypto` modules.

---

## 🚀 Quick Start

```bash
# Node.js ≥ 18 required (uses crypto.randomUUID)
node index.js
# Server starts at http://localhost:3000
```

---

## 📁 Project Structure

```
user-management-api/
├── index.js                         # Entry point
└── src/
    ├── server.js                    # HTTP server bootstrap
    ├── router.js                    # Route matching & dispatch
    ├── config.js                    # App-wide constants
    ├── db.js                        # In-memory data store + CRUD helpers
    ├── controllers/
    │   └── userController.js        # Route handlers (business logic)
    └── utils/
        ├── helpers.js               # sendJSON, matchPath, parseQuery …
        └── validators.js            # Input validation for POST / PUT
```

---

## 📋 Endpoints

| Method   | Path         | Description                          |
|----------|-------------|--------------------------------------|
| `GET`    | `/users`     | List users (search, sort, paginate)  |
| `GET`    | `/users/:id` | Get a single user                    |
| `POST`   | `/users`     | Create a new user                    |
| `PUT`    | `/users/:id` | Update an existing user              |
| `DELETE` | `/users/:id` | Delete a user                        |
| `GET`    | `/health`    | Health check                         |

---

## 🔍 Query Parameters — `GET /users`

| Param    | Type   | Default     | Description                                    |
|----------|--------|-------------|------------------------------------------------|
| `search` | string | —           | Searches name, email, role (case-insensitive)  |
| `role`   | string | —           | Filter by exact role                           |
| `sort`   | string | `createdAt` | Field to sort by (`name`, `email`, `createdAt`, `role`) |
| `order`  | string | `asc`       | `asc` or `desc`                                |
| `page`   | number | `1`         | Page number                                    |
| `limit`  | number | `10`        | Results per page (max 100)                     |

---

## 👤 User Schema

```json
{
  "id":        "uuid-v4",
  "name":      "Alice Johnson",
  "email":     "alice@example.com",
  "role":      "admin",
  "age":       32,
  "createdAt": "2026-03-25T10:00:00.000Z",
  "updatedAt": "2026-03-25T10:00:00.000Z"
}
```

| Field   | Required | Type   | Notes                              |
|---------|----------|--------|------------------------------------|
| `name`  | ✅ yes   | string | max 100 chars                      |
| `email` | ✅ yes   | string | valid email, unique, max 255 chars |
| `role`  | ❌ no    | string | `admin`, `user`, `moderator`       |
| `age`   | ❌ no    | number | integer 1–120                      |

---

## 📬 Example Requests

### List all users
```bash
curl http://localhost:3000/users
```

### Search users
```bash
curl "http://localhost:3000/users?search=alice"
```

### Sort + paginate
```bash
curl "http://localhost:3000/users?sort=name&order=asc&page=1&limit=5"
```

### Filter by role
```bash
curl "http://localhost:3000/users?role=admin"
```

### Get user by ID
```bash
curl http://localhost:3000/users/<id>
```

### Create a user
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","role":"user","age":30}'
```

### Update a user
```bash
curl -X PUT http://localhost:3000/users/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","age":31}'
```

### Delete a user
```bash
curl -X DELETE http://localhost:3000/users/<id>
```

---

## 📦 Response Envelope

**Success**
```json
{
  "success": true,
  "data": { ... },
  "message": "..."
}
```

**List with pagination meta**
```json
{
  "success": true,
  "meta": { "total": 5, "page": 1, "limit": 10, "pages": 1, "sort": "name", "order": "asc" },
  "data": [ ... ]
}
```

**Error**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": ["name is required", "email must be valid"]
  }
}
```

---

## 🔢 HTTP Status Codes

| Code | Meaning                       |
|------|-------------------------------|
| 200  | OK                            |
| 201  | Created                       |
| 204  | No Content (OPTIONS)          |
| 400  | Bad Request (invalid query)   |
| 404  | Not Found                     |
| 409  | Conflict (duplicate email)    |
| 422  | Unprocessable Entity (validation error) |

---

## ⚙️ Design Decisions

- **Zero dependencies** — only Node.js built-in modules (`http`, `url`, `crypto`)
- **In-memory storage** — pre-seeded with 5 users; data resets on restart
- **UUID v4** via `crypto.randomUUID()` (Node ≥ 18)
- **CORS headers** included for local testing with tools like Postman or a browser
- **Consistent response envelope** — every response has `success`, `data`, optional `meta`
