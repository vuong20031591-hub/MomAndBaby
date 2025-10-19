# Step-by-Step Guide - Fix ERR_NETWORK

## 📋 Prerequisites

- Node.js 18+
- npm 9+
- MongoDB installed (or Docker)
- Xcode with iOS development setup
- Physical iPhone (iOS 13+)
- Same WiFi network for Mac and iPhone

## 🚀 Complete Setup Process

### Terminal Setup

Open 3 terminals:
- **Terminal 1:** Backend server
- **Terminal 2:** Testing & debugging
- **Terminal 3:** App development

### Step 1: Kill All Existing Processes

```bash
# Terminal 2
# Kill all node processes
killall node

# Kill all expo processes
killall expo

# Kill backend if running
lsof -i :5001 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null || true

# Kill MongoDB if needed
brew services stop mongodb-community
```

### Step 2: Start MongoDB

```bash
# Terminal 2
brew services start mongodb-community

# Verify
brew services list | grep mongodb
# Should show: mongodb-community started
```

### Step 3: Auto-detect IP and Configure

```bash
# Terminal 2
node scripts/setup-backend-ip.js
```

**Expected output:**
```
🔍 Detecting backend IP address...

✅ Detected IP: 172.31.98.232

✅ Updated app.json with IP: 172.31.98.232
✅ Updated services/api.ts with IP: 172.31.98.232
✅ Updated backend/.env with IP: 172.31.98.232

✅ Setup complete!
```

**Verify files were updated:**
```bash
# Check app.json
grep -A 5 "172.31.98.232" app.json

# Check api.ts
grep -A 2 "Using iOS Physical Device URL" services/api.ts

# Check backend/.env
grep "CORS_ORIGIN" backend/.env
```

### Step 4: Start Backend Server

```bash
# Terminal 1
cd backend
npm install  # If needed
npm run dev
```

**Expected output:**
```
Server running on port 5001
Environment: development
API URL: http://localhost:5001/api
MongoDB Connected: mongodb+srv://...
```

**If MongoDB connection fails:**
```bash
# Check MongoDB is running
brew services list | grep mongodb

# If not running
brew services start mongodb-community

# Check MongoDB connection string in backend/.env
cat backend/.env | grep MONGODB_URI
```

### Step 5: Test Backend Connection

```bash
# Terminal 2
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

**If any test fails:**
- Check backend server is running (Terminal 1)
- Check firewall settings
- Check MongoDB is connected
- Check CORS_ORIGIN in backend/.env

### Step 6: Test from iPhone (Safari)

1. **On iPhone:**
   - Open Safari
   - Go to: `http://172.31.98.232:5001/health`
   - Should see: `{"status":"OK",...}`

2. **If fails:**
   - Check iPhone is on same WiFi as Mac
   - Check IP address is correct
   - Check firewall is not blocking port 5001

### Step 7: Rebuild App

```bash
# Terminal 3
npx expo prebuild --platform ios --clean
```

**Expected output:**
```
✅ Prebuild complete
✅ iOS project created
```

**If fails:**
- Check Node.js version: `node --version` (should be 18+)
- Check npm version: `npm --version` (should be 9+)
- Check Xcode is installed: `xcode-select --install`

### Step 8: Run App on Physical Device

```bash
# Terminal 3
npx expo run:ios --device
```

**Expected output:**
```
✅ App installed on device
✅ App running
```

**If fails:**
- Check iPhone is connected via USB
- Check Xcode is installed
- Check developer mode is enabled on iPhone

### Step 9: Test Social Login

1. **On iPhone app:**
   - Tap "Sign In with Google" or "Sign In with Apple"
   - Complete authentication
   - Check if login succeeds

2. **Monitor logs:**
   - Terminal 1 (Backend): Check for incoming requests
   - Terminal 3 (App): Check for console logs

### Step 10: Monitor Logs

**Terminal 1 (Backend):**
```
POST /api/auth/social-login 200 - 1.234 ms
```

**Terminal 3 (App):**
```
[API] Using iOS Physical Device URL: 172.31.98.232
[SocialLogin] Attempt 1/4 - Calling API...
[SocialLogin] Success!
```

## 🔍 Troubleshooting

### ERR_NETWORK Still Occurs

**Check 1: Backend running?**
```bash
# Terminal 2
lsof -i :5001
# Should show node process listening
```

**Check 2: MongoDB connected?**
```bash
# Terminal 1 logs
# Should show: MongoDB Connected: ...
```

**Check 3: IP correct?**
```bash
# Terminal 2
ifconfig | grep "inet " | grep -v 127.0.0.1
# Compare with app.json and api.ts
```

**Check 4: CORS configured?**
```bash
# Terminal 2
grep "CORS_ORIGIN" backend/.env
# Should include your IP
```

### Connection Refused

```bash
# Kill and restart backend
killall node
cd backend
npm run dev
```

### Timeout Errors

```bash
# Check network connectivity
ping 172.31.98.232

# Check port is open
nc -zv 172.31.98.232 5001
```

### Firewall Issues

```bash
# macOS: Check firewall
System Preferences → Security & Privacy → Firewall

# Disable temporarily
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off

# Re-enable
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate on
```

## ✅ Success Indicators

- ✅ Backend server running on port 5001
- ✅ MongoDB connected
- ✅ All backend connection tests pass
- ✅ iPhone can access `http://IP:5001/health`
- ✅ App rebuilt successfully
- ✅ App running on physical device
- ✅ Social login succeeds
- ✅ No ERR_NETWORK errors

## 📊 Expected Console Logs

**Backend (Terminal 1):**
```
Server running on port 5001
Environment: development
MongoDB Connected: mongodb+srv://...
POST /api/auth/social-login 200 - 1.234 ms
```

**App (Terminal 3):**
```
[API] Using iOS Physical Device URL: 172.31.98.232
[SocialLogin] Attempt 1/4 - Calling API...
[SocialLogin] Success!
[CompleteSocialLogin] Success!
```

## 🎯 If Still Failing

1. **Verify all files updated:**
   ```bash
   grep "172.31.98.232" app.json services/api.ts backend/.env
   ```

2. **Check backend logs:**
   - Look for MongoDB connection errors
   - Look for CORS errors
   - Look for port binding errors

3. **Check app logs:**
   - Look for network errors
   - Look for timeout errors
   - Look for API errors

4. **Restart everything:**
   ```bash
   # Kill all processes
   killall node
   killall expo
   
   # Start fresh
   cd backend && npm run dev
   # In new terminal
   npx expo run:ios --device
   ```

## 💡 Tips

1. **Keep terminals open** - Don't close any terminal during testing
2. **Monitor logs** - Watch logs in all terminals for errors
3. **Same WiFi** - iPhone must be on same WiFi as Mac
4. **Check IP** - If IP changes, run setup script again
5. **Rebuild after changes** - Always rebuild app after config changes

