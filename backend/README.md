# Aubook Backend API

Backend API cho ứng dụng Aubook - Pregnancy & Family App

## 🚀 Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JWT
- **SMS:** Twilio
- **Validation:** Joi
- **Security:** Helmet, CORS, Rate Limiting

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB Atlas account
- Twilio account (for SMS OTP)

## 🛠️ Installation

1. Clone repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env
# Edit .env with your credentials
```

4. Start development server:
```bash
npm run dev
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # Mongoose models
│   ├── controllers/     # Route controllers
│   ├── routes/          # API routes
│   ├── middlewares/     # Custom middlewares
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── app.js           # Express app
├── .env.example         # Environment variables template
├── .gitignore
├── package.json
├── README.md
└── server.js            # Entry point
```

## 🔐 Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `TWILIO_ACCOUNT_SID` - Twilio account SID
- `TWILIO_AUTH_TOKEN` - Twilio auth token

## 📚 API Documentation

API documentation will be available at `/api/docs` (Swagger UI)

## 🧪 Testing

```bash
npm test
```

## 🚀 Deployment

```bash
npm start
```

## 📝 License

MIT

