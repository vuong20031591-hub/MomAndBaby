# Admin API Documentation

Base URL: `http://172.31.98.232:5001/api/admin`

## Authentication

All admin endpoints require authentication. Include JWT token in header:

```
Authorization: Bearer <your_access_token>
```

## Endpoints

### Dashboard

#### Get Dashboard Stats
```http
GET /api/admin/dashboard/stats
```

Response:
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 100,
      "pregnantUsers": 60,
      "familyUsers": 40,
      "totalPosts": 500,
      "activePosts": 480,
      "pendingReports": 5,
      "totalArticles": 50,
      "todayUsers": 3
    }
  }
}
```

---

### Users Management

#### Get All Users
```http
GET /api/admin/users?page=1&limit=20&role=pregnant&isActive=true&search=nguyen
```

Query params:
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `role` (string): Filter by role (pregnant, family)
- `isActive` (boolean): Filter by active status
- `search` (string): Search by name or phone

#### Get User Details
```http
GET /api/admin/users/:id
```

#### Update User
```http
PUT /api/admin/users/:id
Content-Type: application/json

{
  "name": "New Name",
  "email": "newemail@example.com",
  "bio": "New bio",
  "isActive": true
}
```

#### Deactivate User
```http
PUT /api/admin/users/:id/deactivate
```

#### Activate User
```http
PUT /api/admin/users/:id/activate
```

#### Delete User (Permanent)
```http
DELETE /api/admin/users/:id
```

---

### Posts Management

#### Get All Posts
```http
GET /api/admin/posts?page=1&limit=20&visibility=public&category=pregnancy_tips&userId=xxx
```

Query params:
- `page` (number): Page number
- `limit` (number): Items per page
- `visibility` (string): Filter by visibility (public, family, private)
- `category` (string): Filter by category
- `userId` (string): Filter by author

#### Get Post Details
```http
GET /api/admin/posts/:id
```

#### Delete Post (Permanent)
```http
DELETE /api/admin/posts/:id
```

#### Hide Post (Soft Delete)
```http
PUT /api/admin/posts/:id/hide
```

---

### Reports Management

#### Get All Reports
```http
GET /api/admin/reports?page=1&limit=20&status=pending&reason=spam
```

Query params:
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Filter by status (pending, reviewing, resolved, dismissed)
- `reason` (string): Filter by reason (spam, inappropriate, harassment, misinformation, other)

#### Get Report Details
```http
GET /api/admin/reports/:id
```

#### Update Report Status
```http
PUT /api/admin/reports/:id/status
Content-Type: application/json

{
  "status": "resolved",
  "action": "content_removed",
  "notes": "Content violates community guidelines"
}
```

Actions:
- `none`: No action taken
- `warning`: Warning issued
- `content_removed`: Post removed
- `user_suspended`: User account suspended

#### Dismiss Report
```http
PUT /api/admin/reports/:id/dismiss
Content-Type: application/json

{
  "notes": "False report, no violation found"
}
```

---

## Testing with curl

### 1. Login to get token
```bash
curl -X POST http://172.31.98.232:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"0123456789","password":"your_password"}'
```

### 2. Get dashboard stats
```bash
curl http://172.31.98.232:5001/api/admin/dashboard/stats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Get all users
```bash
curl "http://172.31.98.232:5001/api/admin/users?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Get pending reports
```bash
curl "http://172.31.98.232:5001/api/admin/reports?status=pending" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Notes

- Admin middleware currently allows all authenticated users (for testing)
- In production, implement proper admin role check
- All endpoints return JSON with `success`, `message`, and `data` fields
- Pagination format: `{ page, limit, total, pages }`
