# Aubook API Test Script (PowerShell)
# Test all API endpoints

$BaseUrl = "http://localhost:5000"
$ApiUrl = "$BaseUrl/api"

# Variables
$AccessToken = ""
$RefreshToken = ""
$SessionId = ""
$Otp = ""
$UserId = ""
$PostId = ""

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "AUBOOK API TEST" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$BaseUrl/health" -Method Get
$response | ConvertTo-Json
Write-Host ""

# Test 2: API Info
Write-Host "Test 2: API Info" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl" -Method Get
$response | ConvertTo-Json
Write-Host ""

# Test 3: Send OTP
Write-Host "Test 3: Send OTP" -ForegroundColor Yellow
$body = @{
    phone = "0988123456"
    purpose = "register"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/auth/send-otp" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
$SessionId = $response.data.sessionId
Write-Host "Session ID: $SessionId" -ForegroundColor Green
Write-Host ""

# Prompt for OTP
Write-Host "Check console log for OTP code" -ForegroundColor Yellow
$Otp = Read-Host "Enter OTP"
Write-Host ""

# Test 4: Verify OTP
Write-Host "Test 4: Verify OTP" -ForegroundColor Yellow
$body = @{
    sessionId = $SessionId
    otp = $Otp
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/auth/verify-otp" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
Write-Host ""

# Test 5: Register
Write-Host "Test 5: Register (Pregnant)" -ForegroundColor Yellow
$body = @{
    phone = "0988123456"
    name = "Nguyen Thi A"
    password = "password123"
    role = "pregnant"
    sessionId = $SessionId
    otp = $Otp
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/auth/register" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
$AccessToken = $response.data.accessToken
$RefreshToken = $response.data.refreshToken
$UserId = $response.data.user.id
Write-Host "Access Token: $($AccessToken.Substring(0, 50))..." -ForegroundColor Green
Write-Host "User ID: $UserId" -ForegroundColor Green
Write-Host ""

# Test 6: Get Profile
Write-Host "Test 6: Get Profile" -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $AccessToken"
}
$response = Invoke-RestMethod -Uri "$ApiUrl/mother/profile" -Method Get -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 7: Update Pregnancy Info
Write-Host "Test 7: Update Pregnancy Info" -ForegroundColor Yellow
$body = @{
    dueDate = "2025-12-31"
    conceptionDate = "2025-04-01"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/mother/pregnancy-info" -Method Post -Body $body -ContentType "application/json" -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 8: Get Pregnancy Stats
Write-Host "Test 8: Get Pregnancy Stats" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/mother/pregnancy-stats" -Method Get -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 9: Create Post
Write-Host "Test 9: Create Post" -ForegroundColor Yellow
$body = @{
    content = "Hom nay em cam thay rat khoe! #pregnancy #health"
    visibility = "public"
    tags = @("pregnancy", "health")
    category = "health"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/posts" -Method Post -Body $body -ContentType "application/json" -Headers $headers
$response | ConvertTo-Json
$PostId = $response.data.post._id
Write-Host "Post ID: $PostId" -ForegroundColor Green
Write-Host ""

# Test 10: Get Posts Feed
Write-Host "Test 10: Get Posts Feed" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/posts?page=1&limit=5" -Method Get
$response | ConvertTo-Json
Write-Host ""

# Test 11: Get Single Post
Write-Host "Test 11: Get Single Post" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/posts/$PostId" -Method Get
$response | ConvertTo-Json
Write-Host ""

# Test 12: Like Post
Write-Host "Test 12: Like Post" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/posts/$PostId/like" -Method Post -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 13: Add Comment
Write-Host "Test 13: Add Comment" -ForegroundColor Yellow
$body = @{
    content = "Chuc mung ban!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/posts/$PostId/comments" -Method Post -Body $body -ContentType "application/json" -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 14: Get Comments
Write-Host "Test 14: Get Comments" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/posts/$PostId/comments?page=1&limit=5" -Method Get
$response | ConvertTo-Json
Write-Host ""

# Test 15: Bookmark Post
Write-Host "Test 15: Bookmark Post" -ForegroundColor Yellow
$body = @{
    collectionName = "Favorites"
    notes = "Bai viet hay"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/posts/$PostId/bookmark" -Method Post -Body $body -ContentType "application/json" -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 16: Get Bookmarks
Write-Host "Test 16: Get Bookmarks" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/bookmarks?page=1&limit=5" -Method Get -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 17: Get Notifications
Write-Host "Test 17: Get Notifications" -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "$ApiUrl/notifications?page=1&limit=5" -Method Get -Headers $headers
$response | ConvertTo-Json
Write-Host ""

# Test 18: Refresh Token
Write-Host "Test 18: Refresh Token" -ForegroundColor Yellow
$body = @{
    refreshToken = $RefreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/auth/refresh-token" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
Write-Host ""

# Test 19: Logout
Write-Host "Test 19: Logout" -ForegroundColor Yellow
$body = @{
    refreshToken = $RefreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/auth/logout" -Method Post -Body $body -ContentType "application/json" -Headers $headers
$response | ConvertTo-Json
Write-Host ""

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "ALL TESTS COMPLETED!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan

