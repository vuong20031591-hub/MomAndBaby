# Admin Setup Guide

## Tạo Admin User

Admin trong hệ thống được phân biệt bởi field `isAdmin: true` trong User model.

### 1. Đăng ký tài khoản thông thường

Trước tiên, đăng ký một tài khoản bình thường qua API:

```bash
curl -X POST http://172.31.98.232:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "0987654321",
    "name": "Admin User",
    "password": "Admin@123456",
    "role": "pregnant",
    "sessionId": "xxx",
    "otp": "123456"
  }'
```

### 2. Set quyền admin cho user

Sử dụng script để set admin:

```bash
cd backend
node src/scripts/setAdmin.js 0987654321
```

Output:
```
✅ Connected to MongoDB
✅ User updated successfully:
   Name: Admin User
   Phone: 0987654321
   Role: pregnant
   isAdmin: true
```

### 3. Xác nhận admin đã được set

List tất cả admin users:

```bash
node src/scripts/listAdmins.js
```

Output:
```
✅ Found 1 admin user(s):

1. Admin User
   Phone: 0987654321
   Role: pregnant
   Created: 1/17/2025
```

### 4. Test login với admin account

```bash
curl -X POST http://172.31.98.232:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "0987654321",
    "password": "Admin@123456"
  }'
```

Lưu lại `accessToken` từ response.

### 5. Test admin API

```bash
curl http://172.31.98.232:5001/api/admin/dashboard/stats \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Nếu thành công, bạn sẽ thấy dashboard stats.

---

## Quản lý Admin Users

### List tất cả admins

```bash
node src/scripts/listAdmins.js
```

### Remove admin access

```bash
node src/scripts/removeAdmin.js 0987654321
```

---

## Scripts Available

- `src/scripts/setAdmin.js <phone>` - Set admin cho user
- `src/scripts/removeAdmin.js <phone>` - Remove admin khỏi user
- `src/scripts/listAdmins.js` - List tất cả admin users

---

## Security Notes

1. **Bảo mật tài khoản admin:**
   - Sử dụng mật khẩu mạnh (ít nhất 12 ký tự)
   - Enable 2FA nếu có
   - Không share credentials

2. **Giới hạn số lượng admin:**
   - Chỉ cấp admin cho người cần thiết
   - Review định kỳ danh sách admin

3. **Logging:**
   - Tất cả admin actions nên được log
   - Monitor suspicious activities

---

## Frontend Admin Login

Sau khi có admin account, login vào admin panel:

1. Mở http://localhost:3001
2. Nhập phone và password
3. Click "Đăng nhập"
4. Redirect to dashboard

Nếu user không có quyền admin, sẽ thấy lỗi: "Admin access required"
