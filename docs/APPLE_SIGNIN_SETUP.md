# Apple Sign In Setup Guide

## 🔴 Lỗi: "The authorization attempt failed for an unknown reason"

### Nguyên nhân

Apple Sign In có thể fail vì nhiều lý do:
1. **Apple Sign In không được cấu hình đúng** trong Xcode
2. **Bundle ID không khớp** giữa app.json và Xcode
3. **Signing Certificate không hợp lệ**
4. **Apple Sign In capability không được enable**
5. **Team ID không được cấu hình**

## ✅ Setup Steps

### 1. Kiểm tra Bundle ID

**File:** `app.json`
```json
{
  "ios": {
    "bundleIdentifier": "com.thientran.aubook"
  }
}
```

**Xcode:**
1. Mở Xcode project
2. Select target
3. General → Bundle Identifier
4. Kiểm tra khớp với app.json

### 2. Enable Apple Sign In Capability

**Xcode:**
1. Select target
2. Signing & Capabilities
3. Click "+ Capability"
4. Search "Sign In with Apple"
5. Click "Sign In with Apple"

**Kết quả:** Thấy "Sign In with Apple" trong Capabilities

### 3. Cấu hình Team ID

**Xcode:**
1. Select target
2. Signing & Capabilities
3. Team: Select your team
4. Kiểm tra Team ID được set

**app.json:**
```json
{
  "ios": {
    "bundleIdentifier": "com.thientran.aubook",
    "usesAppleSignIn": true
  }
}
```

### 4. Cấu hình Signing Certificate

**Xcode:**
1. Preferences → Accounts
2. Select Apple ID
3. Click "Manage Certificates"
4. Kiểm tra có "iOS Development" certificate
5. Nếu không, click "+" để tạo

### 5. Rebuild App

```bash
# Clean build
npx expo prebuild --platform ios --clean

# Hoặc rebuild trong Xcode
Cmd + Shift + K (Clean Build Folder)
Cmd + B (Build)
```

## 🧪 Test Apple Sign In

### Test 1: Kiểm tra Availability

```typescript
import * as AppleAuthentication from 'expo-apple-authentication';

const isAvailable = await AppleAuthentication.isAvailableAsync();
console.log('Apple Sign In available:', isAvailable);
```

**Kết quả mong đợi:** `true` (trên iOS 13+)

### Test 2: Kiểm tra Capability

**Xcode Console:**
```
[AppleSignIn] Bắt đầu Apple Sign In...
```

**Nếu thấy:**
```
[AppleSignIn] Apple Sign In không khả dụng trên thiết bị này
```

→ Capability chưa được enable

### Test 3: Kiểm tra Error Details

```typescript
try {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });
} catch (error: any) {
  console.log('Error code:', error.code);
  console.log('Error message:', error.message);
  console.log('Error name:', error.name);
}
```

## 🔍 Troubleshooting

### Lỗi: "Apple Sign In không khả dụng"

**Nguyên nhân:** Capability chưa được enable

**Giải pháp:**
1. Xcode → Signing & Capabilities
2. Click "+ Capability"
3. Search "Sign In with Apple"
4. Click "Sign In with Apple"
5. Rebuild app

### Lỗi: "The authorization attempt failed"

**Nguyên nhân:** Có thể là:
- Bundle ID không khớp
- Signing certificate không hợp lệ
- Team ID không được cấu hình
- Xcode project corrupted

**Giải pháp:**
1. Kiểm tra Bundle ID khớp
2. Kiểm tra Signing Certificate hợp lệ
3. Kiểm tra Team ID được set
4. Clean build: `npx expo prebuild --platform ios --clean`
5. Rebuild app

### Lỗi: "ERR_CANCELED"

**Nguyên nhân:** User nhấn Cancel

**Giải pháp:** Bình thường, không cần xử lý

### Lỗi: "Network Error" sau Apple Sign In

**Nguyên nhân:** Backend server không accessible

**Giải pháp:**
1. Kiểm tra backend server chạy
2. Kiểm tra CORS_ORIGIN cấu hình đúng
3. Kiểm tra cùng WiFi với Mac

## 📋 Checklist

- [ ] Bundle ID khớp giữa app.json và Xcode
- [ ] Apple Sign In capability được enable
- [ ] Team ID được cấu hình
- [ ] Signing Certificate hợp lệ
- [ ] App rebuilt sau khi enable capability
- [ ] Test trên physical device (iOS 13+)
- [ ] Backend server chạy
- [ ] CORS_ORIGIN cấu hình đúng

## 🎯 Expected Flow

1. User nhấn "Sign In with Apple"
2. Apple Sign In dialog hiện lên
3. User chọn account
4. App nhận credential
5. App gửi credential đến backend
6. Backend verify và trả về tokens
7. App save tokens
8. User logged in

## 📊 Console Logs

**Success:**
```
[AppleSignIn] Bắt đầu Apple Sign In...
[AppleSignIn] Apple Sign In thành công
[SocialLogin] Attempt 1/4 - Calling API...
[SocialLogin] Success!
```

**Failure:**
```
[AppleSignIn] Bắt đầu Apple Sign In...
[AppleSignIn] Error details: {
  code: 'ERR_UNKNOWN',
  message: 'The authorization attempt failed for an unknown reason',
  ...
}
```

## 🔗 References

- [Expo Apple Authentication](https://docs.expo.dev/versions/latest/sdk/apple-authentication/)
- [Apple Sign In Documentation](https://developer.apple.com/sign-in-with-apple/)
- [Xcode Signing & Capabilities](https://developer.apple.com/documentation/xcode/signing-your-app-during-development)

## 💡 Tips

1. **Test trên physical device** - Simulator không hỗ trợ Apple Sign In
2. **Kiểm tra iOS version** - Cần iOS 13+
3. **Kiểm tra Apple ID** - Cần Apple ID trên device
4. **Kiểm tra internet** - Cần kết nối internet
5. **Kiểm tra backend** - Backend cần chạy để verify credential

## ❓ Cần hỗ trợ?

Nếu vẫn gặp vấn đề:
1. Kiểm tra tất cả steps trên
2. Xem console logs chi tiết
3. Cung cấp error message đầy đủ
4. Cung cấp Xcode project structure

