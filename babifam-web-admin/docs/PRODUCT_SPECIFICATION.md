# BabiFam Admin Web Panel - Product Specification Document

**Version:** 1.0  
**Last Updated:** January 2025  
**Project:** BabiFam Admin Dashboard  
**Tech Stack:** Next.js 15.5 + TypeScript + TailwindCSS + shadcn/ui

---

## 📋 Table of Contents

1. [Product Overview](#product-overview)
2. [Core Features](#core-features)
3. [Technical Architecture](#technical-architecture)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Feature Specifications](#feature-specifications)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Security & Authentication](#security--authentication)
9. [AI Integration](#ai-integration)
10. [Testing Strategy](#testing-strategy)

---

## 🎯 Product Overview

### Purpose
BabiFam Admin Web Panel is a comprehensive administrative interface for managing the BabiFam mobile application ecosystem. It provides administrators with tools to manage users, content, reports, and handbook articles with AI-powered content generation capabilities.

### Target Users
- **Super Admins:** Full system access with user management privileges
- **Content Moderators:** Manage posts, reports, and handbook content
- **System Administrators:** Configure system settings and API integrations

### Key Objectives
1. Centralized management of all BabiFam platform resources
2. Efficient content moderation and report handling
3. AI-powered content creation with SEO optimization
4. Real-time dashboard analytics
5. Secure authentication and authorization

---

## 🚀 Core Features

### 1. Dashboard Analytics
- **Real-time Statistics:**
  - Total users (with pregnant/family breakdown)
  - Total posts (active vs inactive)
  - Pending reports count
  - Total handbook articles
  - New users today
- **Visual Components:**
  - Stat cards with trend indicators
  - Quick action buttons
  - Refresh functionality

### 2. User Management
- **User List View:**
  - Paginated table (20 per page)
  - Search by name/phone
  - Filter by role (pregnant/family)
  - Filter by active status
  - Sort by creation date
- **User Actions:**
  - View user details (modal)
  - Edit user information
  - Delete user account
  - Toggle admin privileges
- **User Fields:**
  - Name, phone, email
  - Role (pregnant/family)
  - Admin status
  - Active status
  - Creation date

### 3. Posts Management
- **Post List View:**
  - Paginated table (20 per page)
  - Display post content preview
  - Show author information
  - Image preview (up to 3)
  - Engagement metrics (likes, comments, shares)
  - Visibility status
- **Post Actions:**
  - View full post details
  - Hide/unhide posts
  - Delete posts
  - View post author profile
- **Filtering:**
  - By visibility (public/friends/family)
  - By author
  - By creation date

### 4. Reports Management
- **Report List View:**
  - Paginated table (20 per page)
  - Report reason display
  - Reporter information
  - Reported post preview
  - Report status (pending/resolved/dismissed)
  - Creation timestamp
- **Report Actions:**
  - Resolve report (with action selection)
    - Delete post
    - Hide post
    - Warn user
    - Ban user
  - Dismiss report (with reason)
  - View full report details
- **Filtering:**
  - By status
  - By report reason
  - By creation date

### 5. Handbook Management
- **Category Management:**
  - Create/edit/delete categories
  - Category ordering
  - Category activation toggle
  - Category image upload
  - Description management
- **Article Management:**
  - Create/edit/delete articles
  - Rich text block editor (BlockNote.js)
  - AI-powered content generation
  - SEO optimization features
  - Article ordering within categories
  - Publish/unpublish toggle
  - Comment toggle
- **Article Fields:**
  - Title
  - Description
  - Thumbnail image
  - Content blocks (heading, paragraph, image, list, quote)
  - Meta description (SEO)
  - Focus keyword (SEO)
  - Tags
  - References
  - Category assignment
  - Author information
  - View count tracking

### 6. AI Content Generation
- **Automatic Article Creation:**
  - Topic-based generation
  - Vietnamese SEO optimization (2024 best practices)
  - Structured content (H1 → H2 → H3 hierarchy)
  - 1500-2000 word articles
  - 5-7 main sections (H2)
  - Professional AI-generated images
  - Meta descriptions (140-160 chars)
  - Keyword density 1-2%
- **Image Generation:**
  - Imagine.art Flux Dev integration
  - Pollinations.ai fallback
  - Content-specific prompts
  - Strategic placement (first H2, middle, end)
  - Local storage in backend/uploads/images/
- **AI Models:**
  - Text: Groq (qwen/qwen3-32b)
  - Images: Imagine.art (Flux Dev 1.1)

### 7. Settings Management
- **Configuration Panel:**
  - API key management (database-stored)
  - IMAGINE_API_KEY configuration
  - Last updated timestamp
  - Secure password input fields
  - Save/load functionality
- **Features:**
  - No hardcoded secrets
  - Database-first approach
  - Visual feedback (alerts)
  - External documentation links

---

## 🏗 Technical Architecture

### Frontend Stack
```
Next.js 15.5 (App Router)
├── TypeScript 5.x
├── TailwindCSS 4.x
├── shadcn/ui components
├── BlockNote.js (rich text editor)
├── React Hook Form + Zod
├── Sonner (toast notifications)
└── Lucide React (icons)
```

### Backend Stack
```
Node.js + Express.js
├── MongoDB + Mongoose
├── JWT Authentication
├── Groq SDK (AI text)
├── Axios (HTTP client)
├── Multer (file uploads)
└── Express middlewares
```

### Project Structure
```
babifam-web-admin/
├── app/
│   ├── (auth)/
│   │   └── login/
│   └── (dashboard)/
│       ├── dashboard/
│       ├── users/
│       ├── posts/
│       ├── reports/
│       ├── handbook/
│       └── settings/
├── components/
│   ├── ui/ (shadcn components)
│   └── dashboard/ (custom components)
├── hooks/
│   └── api/ (data fetching hooks)
├── lib/
│   ├── api/ (API client)
│   ├── auth/ (auth context)
│   └── blocknote-converter.ts
├── types/
│   ├── models.ts
│   └── api.ts
└── docs/
    └── PRODUCT_SPECIFICATION.md
```

### Backend Structure
```
backend/src/
├── controllers/
│   └── adminController.js (40+ functions)
├── models/
│   ├── User.js
│   ├── Post.js
│   ├── PostReport.js
│   ├── HandbookCategory.js
│   ├── HandbookArticle.js
│   └── Setting.js
├── middlewares/
│   ├── adminAuth.js
│   └── upload.js
├── routes/
│   └── admin.js
├── services/
│   └── aiService.js
└── scripts/
    ├── createAdmin.js
    ├── setAdmin.js
    ├── removeAdmin.js
    └── listAdmins.js
```

---

## 👥 User Roles & Permissions

### Admin Flag System
```javascript
User {
  isAdmin: Boolean  // true = admin access, false = regular user
}
```

### Permission Matrix

| Feature | Regular User | Admin |
|---------|-------------|-------|
| View Dashboard | ❌ | ✅ |
| Manage Users | ❌ | ✅ |
| Delete Users | ❌ | ✅ |
| Set Admin Rights | ❌ | ✅ |
| Manage Posts | ❌ | ✅ |
| Handle Reports | ❌ | ✅ |
| Manage Handbook | ❌ | ✅ |
| AI Generate Content | ❌ | ✅ |
| Configure Settings | ❌ | ✅ |

### Admin Management Scripts
```bash
# Create new admin
node src/scripts/createAdmin.js

# Set existing user as admin
node src/scripts/setAdmin.js <userId>

# Remove admin privileges
node src/scripts/removeAdmin.js <userId>

# List all admins
node src/scripts/listAdmins.js
```

---

## 📐 Feature Specifications

### 1. Dashboard Page

**Route:** `/dashboard`

**Components:**
- 8 stat cards (grid layout)
- Refresh button
- Auto-refresh on load

**Stats Displayed:**
1. Total Users
2. Pregnant Users
3. Family Users
4. Total Posts
5. Active Posts
6. Pending Reports
7. Total Articles
8. New Users Today

**API Endpoint:** `GET /api/admin/dashboard/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 156,
      "pregnantUsers": 89,
      "familyUsers": 67,
      "totalPosts": 432,
      "activePosts": 398,
      "pendingReports": 12,
      "totalArticles": 48,
      "todayUsers": 3
    }
  }
}
```

---

### 2. Users Management

**Route:** `/users`

**Features:**
- Search bar (name/phone)
- Role filter dropdown
- Active status filter
- Pagination (20/page)
- User table with actions

**User Table Columns:**
1. Name
2. Phone
3. Email
4. Role (badge)
5. Admin Status (badge)
6. Active Status (badge)
7. Created Date
8. Actions (View, Edit, Delete)

**API Endpoints:**
```
GET    /api/admin/users                  # List users (paginated)
GET    /api/admin/users/:id              # Get user details
PUT    /api/admin/users/:id              # Update user
DELETE /api/admin/users/:id              # Delete user
PUT    /api/admin/users/:id/admin        # Set admin
DELETE /api/admin/users/:id/admin        # Remove admin
```

**Request Example:**
```
GET /api/admin/users?page=1&limit=20&role=pregnant&isActive=true&search=nguyen
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "pages": 8
    }
  }
}
```

---

### 3. Posts Management

**Route:** `/posts`

**Features:**
- Visibility filter
- Pagination (20/page)
- Post preview with images
- Engagement metrics
- Hide/Delete actions

**Post Table Columns:**
1. Author (avatar + name)
2. Content (preview)
3. Images (thumbnails)
4. Visibility (badge)
5. Engagement (likes/comments/shares)
6. Created Date
7. Actions (View, Hide, Delete)

**API Endpoints:**
```
GET    /api/admin/posts                  # List posts
GET    /api/admin/posts/:id              # Get post details
PUT    /api/admin/posts/:id/hide         # Hide post
DELETE /api/admin/posts/:id              # Delete post
```

---

### 4. Reports Management

**Route:** `/reports`

**Features:**
- Status filter (pending/resolved/dismissed)
- Reason filter
- Pagination (20/page)
- Resolve/Dismiss dialogs

**Report Table Columns:**
1. Reporter (name + phone)
2. Reported Post (preview)
3. Reason (badge)
4. Status (badge)
5. Created Date
6. Actions (Resolve, Dismiss, View)

**Resolution Actions:**
1. Delete Post
2. Hide Post
3. Warn User
4. Ban User

**API Endpoints:**
```
GET  /api/admin/reports                  # List reports
GET  /api/admin/reports/:id              # Get report details
PUT  /api/admin/reports/:id/resolve      # Resolve report
PUT  /api/admin/reports/:id/dismiss      # Dismiss report
```

**Resolve Request:**
```json
{
  "action": "delete_post",
  "note": "Violated community guidelines"
}
```

---

### 5. Handbook Management

**Route:** `/handbook`

**Features:**
- Category tabs
- Article grid/list view
- Create/Edit/Delete dialogs
- AI Generate button
- BlockNote rich text editor

**Category Fields:**
- Category ID (unique)
- Title
- Description
- Image URL
- Order
- Active Status

**Article Fields:**
- Title (required)
- Description (required)
- Thumbnail (required)
- Content Blocks (BlockNote format)
- Meta Description (SEO, 140-160 chars)
- Focus Keyword (SEO)
- Tags (array)
- References (array)
- Category ID
- Order
- Published Status
- Allow Comments

**BlockNote Content Types:**
1. **Heading** (level: 1, 2, 3)
2. **Paragraph** (text)
3. **Image** (url, alt, caption)
4. **List** (ordered/unordered, items)
5. **Quote** (text, author)

**API Endpoints:**
```
# Categories
GET    /api/admin/handbook/categories
POST   /api/admin/handbook/categories
PUT    /api/admin/handbook/categories/:id
DELETE /api/admin/handbook/categories/:id

# Articles
GET    /api/admin/handbook/articles
POST   /api/admin/handbook/articles
PUT    /api/admin/handbook/articles/:id
DELETE /api/admin/handbook/articles/:id

# AI Generation
POST   /api/admin/handbook/generate
```

**AI Generate Request:**
```json
{
  "categoryId": "pregnancy-guide",
  "topic": "Dinh dưỡng cho bà bầu 3 tháng đầu"
}
```

**AI Generate Response:**
```json
{
  "success": true,
  "data": {
    "article": {
      "title": "Dinh Dưỡng Cho Bà Bầu 3 Tháng Đầu",
      "description": "Hướng dẫn chi tiết...",
      "metaDescription": "Khám phá bí quyết...",
      "focusKeyword": "dinh dưỡng bà bầu",
      "tags": ["dinh dưỡng", "thai kỳ", ...],
      "references": ["https://..."],
      "contents": [
        {
          "type": "heading",
          "level": 1,
          "text": "..."
        },
        {
          "type": "paragraph",
          "text": "..."
        },
        {
          "type": "image",
          "url": "http://localhost:5001/uploads/images/abc123.png",
          "alt": "...",
          "caption": "..."
        }
      ]
    }
  }
}
```

---

### 6. Settings Page

**Route:** `/settings`

**Features:**
- API key configuration
- Secure password inputs
- Save/Load functionality
- Success/Error alerts
- Last updated timestamp
- External documentation links

**Configurable Settings:**
- `IMAGINE_API_KEY` (Imagine.art API key)

**API Endpoints:**
```
GET    /api/admin/settings                # Get all settings
GET    /api/admin/settings/:key           # Get setting by key
PUT    /api/admin/settings/:key           # Update setting
DELETE /api/admin/settings/:key           # Delete setting
```

**Setting Model:**
```javascript
{
  key: String (unique, required),
  value: String (required),
  description: String,
  updatedBy: ObjectId (User),
  updatedAt: Date
}
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5001/api
```

### Authentication
All admin endpoints require JWT authentication:
```
Authorization: Bearer <access_token>
```

### Standard Response Format
```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": [...] // Optional validation errors
}
```

### Pagination Format
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "pages": 8
    }
  }
}
```

### Complete Endpoint List

#### Authentication
```
POST   /api/auth/login                   # Login
POST   /api/auth/logout                  # Logout
POST   /api/auth/refresh-token           # Refresh token
GET    /api/auth/me                      # Get current user
```

#### Dashboard
```
GET    /api/admin/dashboard/stats        # Get dashboard stats
```

#### Users
```
GET    /api/admin/users                  # List users
GET    /api/admin/users/:id              # Get user
PUT    /api/admin/users/:id              # Update user
DELETE /api/admin/users/:id              # Delete user
PUT    /api/admin/users/:id/admin        # Set admin
DELETE /api/admin/users/:id/admin        # Remove admin
```

#### Posts
```
GET    /api/admin/posts                  # List posts
GET    /api/admin/posts/:id              # Get post
PUT    /api/admin/posts/:id/hide         # Hide/unhide post
DELETE /api/admin/posts/:id              # Delete post
```

#### Reports
```
GET    /api/admin/reports                # List reports
GET    /api/admin/reports/:id            # Get report
PUT    /api/admin/reports/:id/resolve    # Resolve report
PUT    /api/admin/reports/:id/dismiss    # Dismiss report
```

#### Handbook Categories
```
GET    /api/admin/handbook/categories         # List categories
POST   /api/admin/handbook/categories         # Create category
PUT    /api/admin/handbook/categories/:id     # Update category
DELETE /api/admin/handbook/categories/:id     # Delete category
```

#### Handbook Articles
```
GET    /api/admin/handbook/articles           # List articles
POST   /api/admin/handbook/articles           # Create article
PUT    /api/admin/handbook/articles/:id       # Update article
DELETE /api/admin/handbook/articles/:id       # Delete article
POST   /api/admin/handbook/generate           # AI generate article
```

#### Settings
```
GET    /api/admin/settings                    # Get all settings
GET    /api/admin/settings/:key               # Get setting
PUT    /api/admin/settings/:key               # Update setting
DELETE /api/admin/settings/:key               # Delete setting
```

---

## 🗄 Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  name: String (required),
  phone: String (required, unique),
  email: String,
  password: String (hashed),
  role: String (enum: ['pregnant', 'family']),
  isAdmin: Boolean (default: false),
  isActive: Boolean (default: true),
  avatar: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Post Model
```javascript
{
  _id: ObjectId,
  authorId: ObjectId (User),
  content: String (required),
  images: [String],
  visibility: String (enum: ['public', 'friends', 'family']),
  isActive: Boolean (default: true),
  likesCount: Number,
  commentsCount: Number,
  sharesCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### PostReport Model
```javascript
{
  _id: ObjectId,
  postId: ObjectId (Post),
  reportedBy: ObjectId (User),
  reason: String (enum: [
    'spam',
    'inappropriate_content',
    'harassment',
    'false_information',
    'violence',
    'other'
  ]),
  description: String,
  status: String (enum: ['pending', 'resolved', 'dismissed']),
  resolvedBy: ObjectId (User),
  resolvedAt: Date,
  action: String,
  note: String,
  createdAt: Date,
  updatedAt: Date
}
```

### HandbookCategory Model
```javascript
{
  _id: ObjectId,
  categoryId: String (required, unique),
  title: String (required),
  description: String,
  image: String,
  order: Number (default: 0),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### HandbookArticle Model
```javascript
{
  _id: ObjectId,
  categoryId: String (required),
  title: String (required),
  description: String (required),
  thumbnail: String (required),
  contents: [{
    type: String (enum: ['heading', 'paragraph', 'image', 'list', 'quote']),
    level: Number (1, 2, 3),
    text: String,
    url: String,
    alt: String,
    caption: String,
    items: [String],
    author: String
  }],
  metaDescription: String (max: 160),
  focusKeyword: String (max: 100),
  tags: [String],
  references: [String],
  order: Number (default: 0),
  isPublished: Boolean (default: false),
  allowComments: Boolean (default: true),
  viewCount: Number (default: 0),
  slug: String,
  author: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

### Setting Model
```javascript
{
  _id: ObjectId,
  key: String (required, unique),
  value: String (required),
  description: String,
  updatedBy: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Security & Authentication

### JWT Authentication Flow
```
1. User logs in → POST /api/auth/login
2. Backend validates credentials
3. Backend returns:
   - accessToken (expires: 15 min)
   - refreshToken (expires: 7 days)
4. Client stores tokens in memory
5. Client sends accessToken in Authorization header
6. On 401 error → Auto-refresh using refreshToken
7. On logout → Clear tokens and redirect
```

### Token Structure
```javascript
accessToken: {
  id: userId,
  iat: timestamp,
  exp: timestamp (15 minutes)
}

refreshToken: {
  id: userId,
  iat: timestamp,
  exp: timestamp (7 days)
}
```

### Admin Authorization Middleware
```javascript
// backend/src/middlewares/adminAuth.js
exports.requireAdmin = () => {
  return (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
    next();
  };
};
```

### Protected Route Usage
```javascript
// Backend
router.get('/users', requireAuth, requireAdmin(), getAllUsers);

// Frontend
<ProtectedRoute requireAdmin>
  <DashboardLayout>
    <UsersPage />
  </DashboardLayout>
</ProtectedRoute>
```

### Password Security
- Hashing: bcrypt with salt rounds 10
- No plaintext passwords stored
- Password validation on change
- Secure password inputs (type="password")

### API Security
- CORS configured for allowed origins
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- SQL injection prevention (NoSQL)
- XSS protection
- CSRF token validation

---

## 🤖 AI Integration

### Text Generation (Groq)

**Model:** qwen/qwen3-32b  
**Temperature:** 0.3 (balanced creativity)  
**Max Tokens:** 8000

**System Prompt:**
```
You are a professional Vietnamese content writer specializing in pregnancy and parenting topics. Generate a comprehensive, SEO-optimized article following Vietnamese SEO best practices 2024:

1. STRUCTURE:
   - H1: Article title (1 only)
   - H2: 5-7 main sections
   - H3: Sub-sections under H2 when needed
   - Word count: 1500-2000 words

2. SEO OPTIMIZATION:
   - Meta description: 140-160 characters
   - Focus keyword placement:
     * In H1 title
     * In first 100 words
     * In 1-2 H2 headings
     * In meta description
   - Keyword density: 1-2%

3. CONTENT QUALITY:
   - Professional, trustworthy tone
   - Evidence-based information
   - Practical, actionable advice
   - Vietnamese language, natural flow
   - Engaging introduction
   - Clear conclusion

4. IMAGE PROMPTS:
   - Generate 3-4 specific imagePrompts
   - Each prompt describes exact scene for that section
   - Professional, realistic style
   - Vietnamese context when applicable
```

**Content Generation Flow:**
```
1. User clicks "AI Generate" button
2. Frontend sends topic + categoryId
3. Backend calls Groq API
4. Groq generates structured JSON:
   {
     title, description, metaDescription,
     focusKeyword, tags, references,
     contents: [...blocks],
     imagePrompts: [...]
   }
5. Backend generates images for each prompt
6. Backend inserts images at strategic positions
7. Backend returns complete article
8. Frontend auto-fills editor
```

### Image Generation (Imagine.art + Pollinations.ai)

**Primary:** Imagine.art Flux Dev 1.1  
**Fallback:** Pollinations.ai (free, unlimited)

**Imagine.art Configuration:**
```javascript
{
  model: "flux",
  prompt: imagePrompt,
  negative_prompt: "watermark, text, logo, signature",
  width: 1024,
  height: 1024,
  steps: 30,
  cfg: 7,
  seed: -1 (random)
}
```

**Image Storage:**
- Location: `backend/uploads/images/`
- Format: PNG
- Naming: `{timestamp}-{random}.png`
- URL: `http://localhost:5001/uploads/images/{filename}`

**Image Insertion Strategy:**
```javascript
const totalSections = h2Sections.length;
const imagePositions = [
  Math.floor(totalSections * 0.33),  // After ~33% content
  Math.floor(totalSections * 0.66),  // After ~66% content
  totalSections - 1                   // Near end
];
```

**Fallback Logic:**
```javascript
1. Try get IMAGINE_API_KEY from database
2. If key exists:
   - Call Imagine.art API
   - Save binary PNG to disk
   - Return local URL
3. If no key or API fails:
   - Use Pollinations.ai
   - Generate URL only (no download)
   - Return Pollinations URL
```

**Error Handling:**
- JSON parsing errors → Manual fix
- API timeout → Retry once
- Invalid response → Use fallback
- All errors logged for debugging

---

## 🧪 Testing Strategy

### Manual Testing Checklist

#### Authentication
- [ ] Login with valid admin credentials
- [ ] Login with invalid credentials (error)
- [ ] Login with non-admin user (redirect)
- [ ] Auto logout on token expiration
- [ ] Token auto-refresh works
- [ ] Logout clears session

#### Dashboard
- [ ] Stats load correctly
- [ ] Stats show accurate counts
- [ ] Refresh button updates data
- [ ] Visual layout responsive
- [ ] Icons display properly

#### Users Management
- [ ] User list loads (paginated)
- [ ] Search by name works
- [ ] Search by phone works
- [ ] Filter by role works
- [ ] Filter by active status works
- [ ] Pagination works
- [ ] View user details modal
- [ ] Edit user updates correctly
- [ ] Delete user removes from DB
- [ ] Set admin grants privileges
- [ ] Remove admin revokes privileges

#### Posts Management
- [ ] Post list loads (paginated)
- [ ] Filter by visibility works
- [ ] Post images display
- [ ] Engagement counts show
- [ ] Hide post toggles visibility
- [ ] Delete post removes from DB
- [ ] Post preview shows content
- [ ] Author info displays

#### Reports Management
- [ ] Report list loads (paginated)
- [ ] Filter by status works
- [ ] Filter by reason works
- [ ] Resolve report dialog opens
- [ ] Resolve action executes
- [ ] Dismiss report dialog opens
- [ ] Dismiss action executes
- [ ] Report details display

#### Handbook Management
- [ ] Category list loads
- [ ] Create category works
- [ ] Edit category updates
- [ ] Delete category removes
- [ ] Article list loads (paginated)
- [ ] Filter by category works
- [ ] Create article works
- [ ] Edit article updates
- [ ] Delete article removes
- [ ] BlockNote editor loads
- [ ] AI Generate button works
- [ ] AI generates complete article
- [ ] Images inserted correctly
- [ ] SEO fields populated

#### Settings
- [ ] Settings page loads
- [ ] API key input secure
- [ ] Save setting works
- [ ] Load setting retrieves value
- [ ] Delete setting removes
- [ ] Success alerts display
- [ ] Error alerts display

### Performance Testing
- [ ] Page load < 2 seconds
- [ ] API response < 500ms
- [ ] Image generation < 30 seconds
- [ ] Text generation < 15 seconds
- [ ] Pagination smooth
- [ ] No memory leaks
- [ ] Large datasets handle well

### Security Testing
- [ ] Non-admin cannot access routes
- [ ] Expired tokens rejected
- [ ] SQL injection prevented
- [ ] XSS attacks blocked
- [ ] CSRF tokens validated
- [ ] Sensitive data not exposed
- [ ] Passwords properly hashed

### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari (latest)

### Responsive Design
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

---

## 🚀 Deployment Guide

### Prerequisites
```bash
Node.js >= 18.x
MongoDB >= 6.x
NPM >= 9.x
```

### Environment Variables

**Backend (.env):**
```env
PORT=5001
MONGODB_URI=mongodb://...
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
GROQ_API_KEY=your-groq-api-key
NODE_ENV=production
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

### Build & Deploy

**Backend:**
```bash
cd backend
npm install
npm run build  # If using TypeScript
npm start
```

**Frontend:**
```bash
cd babifam-web-admin
npm install
npm run build
npm start
```

### Production Checklist
- [ ] Environment variables set
- [ ] MongoDB connection secure
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] SSL/TLS certificates installed
- [ ] Backup strategy implemented
- [ ] Monitoring tools setup
- [ ] Admin user created
- [ ] API keys configured in database

---

## 📊 Performance Metrics

### Target Metrics
- **Page Load Time:** < 2 seconds
- **API Response Time:** < 500ms
- **AI Text Generation:** < 15 seconds
- **AI Image Generation:** < 30 seconds per image
- **Database Query Time:** < 100ms
- **Build Time:** < 60 seconds

### Optimization Techniques
1. **Frontend:**
   - Code splitting with Next.js
   - Image optimization
   - Lazy loading components
   - Memoization (React.memo, useMemo)
   - Debounced search inputs

2. **Backend:**
   - Database indexing
   - Query optimization
   - Pagination
   - Caching (Redis future)
   - Connection pooling

3. **AI:**
   - Parallel image generation
   - Error recovery mechanisms
   - Fallback strategies
   - Request timeouts

---

## 🔮 Future Enhancements

### Planned Features
1. **Advanced Analytics:**
   - User growth charts
   - Post engagement trends
   - Report resolution metrics
   - Content performance analytics

2. **Bulk Operations:**
   - Bulk user actions
   - Bulk post moderation
   - CSV import/export

3. **Advanced AI:**
   - Article translation
   - Content suggestions
   - Automatic tagging
   - Image optimization

4. **Notification System:**
   - Real-time alerts
   - Email notifications
   - Push notifications

5. **Audit Logs:**
   - Admin action tracking
   - Change history
   - Rollback capabilities

6. **Enhanced Security:**
   - Two-factor authentication
   - IP whitelisting
   - Session management

---

## 📞 Support & Maintenance

### Common Issues

**Issue:** Images not generating  
**Solution:** Check IMAGINE_API_KEY in Settings page, verify Pollinations.ai fallback

**Issue:** Login fails  
**Solution:** Verify user has isAdmin: true, check JWT_SECRET

**Issue:** Posts not loading  
**Solution:** Check MongoDB connection, verify API endpoint returns data.items

**Issue:** Build errors  
**Solution:** Run `npm install`, check TypeScript types, verify all imports

### Contact
- **Technical Lead:** [Your Name]
- **Documentation:** See `/docs` folder
- **Repository:** [Git URL]

---

## 📝 Version History

**v1.0.0** - January 2025
- Initial release
- All core features implemented
- AI integration complete
- SEO optimization added
- Settings management
- Production-ready build

---

**End of Product Specification Document**
