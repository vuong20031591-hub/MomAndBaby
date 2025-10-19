# Backend Setup Checklist - ERR_NETWORK Debugging

## 🔴 Vấn đề: Backend Server Không Accessible

Lỗi ERR_NETWORK xảy ra vì **backend server không chạy hoặc không accessible** từ physical device.

## ✅ Checklist: Khởi động Backend Server

### 1. Kiểm tra Backend Server đang chạy

```bash
# Terminal 1: Khởi động backend server
cd backend
npm install  # Nếu chưa cài dependencies
npm run dev  # Hoặc: npm start
```

**Kết quả mong đợi:**
```
Server running on port 5001
Environment: development
API URL: http://localhost:5001/api
MongoDB Connected: ...
```

### 2. Kiểm tra MongoDB Connection

Backend cần kết nối đến MongoDB. Nếu MongoDB không chạy:

```bash
# Kiểm tra MongoDB status
# macOS
brew services list | grep mongodb

# Hoặc khởi động MongoDB
brew services start mongodb-community

# Hoặc nếu dùng Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. Kiểm tra .env Configuration

```bash
# Xem backend/.env
cat backend/.env
```

**Cần có:**
```
PORT=5001
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
CORS_ORIGIN=http://localhost:3000,http://localhost:19006,exp://172.31.98.232:8081,http://172.31.98.232:5001
```

### 4. Xác định IP Address của Mac

```bash
# Tìm IP address của Mac
ifconfig | grep "inet " | grep -v 127.0.0.1

# Kết quả ví dụ:
# inet 172.31.98.232 netmask 0xffffff00 broadcast 172.31.98.255
```

**Ghi nhớ IP address này** (ví dụ: `172.31.98.232`)

### 5. Cập nhật CORS_ORIGIN trong backend/.env

```bash
# backend/.env
CORS_ORIGIN=http://localhost:3000,http://localhost:19006,exp://172.31.98.232:8081,http://172.31.98.232:5001
```

**Thay `172.31.98.232` bằng IP address của bạn**

### 6. Restart Backend Server

```bash
# Ctrl+C để dừng server
# Sau đó khởi động lại
npm run dev
```

## 🧪 Test Backend Connection

### Test 1: Từ Mac (localhost)

```bash
# Terminal 2: Test health endpoint
curl http://localhost:5001/health

# Kết quả mong đợi:
# {"status":"OK","timestamp":"...","uptime":...}
```

### Test 2: Từ Mac (IP address)

```bash
# Test từ IP address
curl http://172.31.98.232:5001/health

# Kết quả mong đợi:
# {"status":"OK","timestamp":"...","uptime":...}
```

### Test 3: Từ iPhone (Safari)

1. Mở Safari trên iPhone
2. Truy cập: `http://172.31.98.232:5001/health`
3. Kết quả mong đợi: `{"status":"OK",...}`

**Nếu không thấy kết quả:**
- Kiểm tra iPhone cùng WiFi với Mac
- Kiểm tra firewall settings
- Kiểm tra port 5001 không bị chặn

### Test 4: Từ App (Expo)

```typescript
import { testCurrentAPIConfig } from '@/services/network-utils';

const result = await testCurrentAPIConfig();
console.log(result);
// Kết quả mong đợi:
// {
//   success: true,
//   baseURL: 'http://172.31.98.232:5001/api',
//   message: 'API configuration đang hoạt động tốt'
// }
```

## 🔍 Troubleshooting

### Lỗi: "Connection refused"

**Nguyên nhân:** Backend server không chạy

**Giải pháp:**
```bash
cd backend
npm run dev
```

### Lỗi: "Cannot GET /health"

**Nguyên nhân:** Backend server chạy nhưng route không tồn tại

**Giải pháp:**
- Kiểm tra `backend/src/app.js` có route `/health` không
- Restart backend server

### Lỗi: "CORS error"

**Nguyên nhân:** IP address không được phép trong CORS_ORIGIN

**Giải pháp:**
```bash
# backend/.env
CORS_ORIGIN=http://172.31.98.232:5001
# Restart backend
npm run dev
```

### Lỗi: "MongoDB connection failed"

**Nguyên nhân:** MongoDB không chạy hoặc connection string sai

**Giải pháp:**
```bash
# Kiểm tra MongoDB
brew services list | grep mongodb

# Khởi động MongoDB
brew services start mongodb-community

# Hoặc kiểm tra MONGODB_URI trong .env
cat backend/.env | grep MONGODB_URI
```

### Lỗi: "Firewall blocking connection"

**Nguyên nhân:** Firewall chặn port 5001

**Giải pháp:**
```bash
# macOS: Cho phép port 5001
sudo lsof -i :5001  # Xem process sử dụng port

# Hoặc disable firewall tạm thời
# System Preferences → Security & Privacy → Firewall
```

## 📊 Network Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Mac (172.31.98.232)                  │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Backend Server (Port 5001)                      │   │
│  │  - Express.js                                    │   │
│  │  - MongoDB connection                            │   │
│  │  - CORS enabled                                  │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          ↑
                    WiFi Network
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    iPhone (Physical)                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Aubook App (Expo)                               │   │
│  │  - API Client (Axios)                            │   │
│  │  - Social Auth Service                           │   │
│  │  - Network Utils                                 │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Complete Setup Steps

1. **Khởi động MongoDB:**
   ```bash
   brew services start mongodb-community
   ```

2. **Cập nhật backend/.env:**
   ```bash
   # Xác định IP address
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Cập nhật CORS_ORIGIN
   CORS_ORIGIN=http://YOUR_IP:5001
   ```

3. **Khởi động Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```

4. **Test từ Mac:**
   ```bash
   curl http://YOUR_IP:5001/health
   ```

5. **Test từ iPhone:**
   - Safari: `http://YOUR_IP:5001/health`
   - App: Chạy social login

6. **Kiểm tra Console Logs:**
   - Không có "Require cycle" warning
   - Thấy `[API] Using iOS Physical Device URL: YOUR_IP`
   - Thấy `[NetworkUtils] Connection test result: SUCCESS`

## ✅ Success Indicators

- ✅ Backend server chạy trên port 5001
- ✅ MongoDB connected
- ✅ CORS_ORIGIN cấu hình đúng
- ✅ iPhone cùng WiFi với Mac
- ✅ Firewall cho phép port 5001
- ✅ App có thể kết nối đến backend
- ✅ Social login hoạt động

## 📞 Liên hệ hỗ trợ

Nếu vẫn gặp vấn đề:
1. Kiểm tra tất cả steps trên
2. Xem console logs chi tiết
3. Chạy `testCurrentAPIConfig()` để debug
4. Cung cấp error message đầy đủ

