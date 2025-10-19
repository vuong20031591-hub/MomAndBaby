# Quick Start - Backend Setup & Testing

## 🚀 Automatic Setup (Recommended)

### Step 1: Auto-detect IP and Configure

```bash
# This script will:
# 1. Detect your local IP address
# 2. Update app.json with NSAppTransportSecurity
# 3. Update services/api.ts with the IP
# 4. Update backend/.env with CORS_ORIGIN

node scripts/setup-backend-ip.js
```

**Output:**
```
🔍 Detecting backend IP address...

✅ Detected IP: 172.31.98.232

✅ Updated app.json with IP: 172.31.98.232
✅ Updated services/api.ts with IP: 172.31.98.232
✅ Updated backend/.env with IP: 172.31.98.232

✅ Setup complete!

📝 Next steps:
1. Restart backend server: cd backend && npm run dev
2. Rebuild app: npx expo prebuild --platform ios --clean
3. Run app on physical device

🔗 Backend URL: http://172.31.98.232:5001/api
```

### Step 2: Start Backend Server

```bash
# Terminal 1
cd backend
npm run dev
```

**Expected output:**
```
Server running on port 5001
Environment: development
API URL: http://localhost:5001/api
MongoDB Connected: ...
```

### Step 3: Test Backend Connection

```bash
# Terminal 2 (new terminal)
node scripts/test-backend.js
```

**Expected output:**
```
🚀 Backend Connection Test

📍 Local IP: 172.31.98.232

Testing connections:

🔍 Testing: http://localhost:5001/health
✅ SUCCESS (200)
   Response: { status: 'OK', timestamp: '...', uptime: ... }

🔍 Testing: http://127.0.0.1:5001/health
✅ SUCCESS (200)
   Response: { status: 'OK', timestamp: '...', uptime: ... }

🔍 Testing: http://172.31.98.232:5001/health
✅ SUCCESS (200)
   Response: { status: 'OK', timestamp: '...', uptime: ... }
```

### Step 4: Rebuild App

```bash
# Terminal 3 (new terminal)
npx expo prebuild --platform ios --clean
```

### Step 5: Run App on Physical Device

```bash
# Terminal 3
npx expo run:ios --device
```

## 🧪 Manual Testing

### Test 1: From Mac (Terminal)

```bash
# Test localhost
curl http://localhost:5001/health

# Test IP address
curl http://172.31.98.232:5001/health

# Expected response
{"status":"OK","timestamp":"2024-01-01T00:00:00.000Z","uptime":123.45}
```

### Test 2: From iPhone (Safari)

1. Open Safari on iPhone
2. Go to: `http://172.31.98.232:5001/health`
3. Expected: `{"status":"OK",...}`

### Test 3: From App

```typescript
import { testCurrentAPIConfig } from '@/services/network-utils';

const result = await testCurrentAPIConfig();
console.log(result);
// Expected:
// {
//   success: true,
//   baseURL: 'http://172.31.98.232:5001/api',
//   message: 'API configuration đang hoạt động tốt'
// }
```

## 🔍 Troubleshooting

### Backend Server Not Running

```bash
# Check if port 5001 is in use
lsof -i :5001

# Kill process if needed
kill -9 <PID>

# Start backend
cd backend
npm run dev
```

### MongoDB Not Connected

```bash
# Check MongoDB status
brew services list | grep mongodb

# Start MongoDB
brew services start mongodb-community

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Connection Refused

```bash
# Make sure backend is running
cd backend
npm run dev

# Check if listening on port 5001
netstat -an | grep 5001
```

### CORS Error

```bash
# Check backend/.env
cat backend/.env | grep CORS_ORIGIN

# Should include your IP:
# CORS_ORIGIN=http://localhost:3000,http://localhost:19006,exp://172.31.98.232:8081,http://172.31.98.232:5001

# Restart backend after updating
npm run dev
```

### Firewall Blocking

```bash
# macOS: Check firewall
System Preferences → Security & Privacy → Firewall

# Or disable temporarily
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off

# Re-enable
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate on
```

## 📊 Complete Flow

```
1. Run setup script
   ↓
2. Start backend server (cd backend && npm run dev)
   ↓
3. Test backend connection (node scripts/test-backend.js)
   ↓
4. Rebuild app (npx expo prebuild --platform ios --clean)
   ↓
5. Run app on physical device (npx expo run:ios --device)
   ↓
6. Test social login
```

## ✅ Checklist

- [ ] Run `node scripts/setup-backend-ip.js`
- [ ] Backend server running on port 5001
- [ ] MongoDB connected
- [ ] Test backend connection: `node scripts/test-backend.js`
- [ ] All tests passed
- [ ] App rebuilt
- [ ] App running on physical device
- [ ] Social login working

## 📝 Files Modified

- `app.json` - NSAppTransportSecurity updated
- `services/api.ts` - IP address updated
- `backend/.env` - CORS_ORIGIN updated

## 🎯 Expected Result

- ✅ Backend server accessible from physical device
- ✅ No ERR_NETWORK errors
- ✅ Social login working
- ✅ Tokens saved and user logged in

## 💡 Tips

1. **Keep backend running** - Don't close the backend terminal
2. **Same WiFi** - iPhone must be on same WiFi as Mac
3. **Check IP** - If IP changes, run setup script again
4. **Rebuild after changes** - Always rebuild app after config changes
5. **Check logs** - Monitor console logs for errors

## 🆘 Still Having Issues?

1. Check all steps above
2. Run `node scripts/test-backend.js` to verify connection
3. Check console logs for error details
4. Verify backend/.env has correct CORS_ORIGIN
5. Verify app.json has correct NSAppTransportSecurity
6. Verify services/api.ts has correct IP address

