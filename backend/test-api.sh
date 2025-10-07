#!/bin/bash

# Aubook API Test Script
# Test all API endpoints

BASE_URL="http://localhost:5001"
API_URL="$BASE_URL/api"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Variables
ACCESS_TOKEN=""
REFRESH_TOKEN=""
SESSION_ID=""
OTP=""
USER_ID=""
POST_ID=""

echo "========================================="
echo "AUBOOK API TEST"
echo "========================================="
echo ""

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
curl -s $BASE_URL/health | jq .
echo ""

# Test 2: API Info
echo -e "${YELLOW}Test 2: API Info${NC}"
curl -s $API_URL | jq .
echo ""

# Test 3: Send OTP
echo -e "${YELLOW}Test 3: Send OTP${NC}"
RESPONSE=$(curl -s -X POST $API_URL/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "0988123456",
    "purpose": "register"
  }')
echo $RESPONSE | jq .

# Extract sessionId
SESSION_ID=$(echo $RESPONSE | jq -r '.data.sessionId')
echo -e "${GREEN}Session ID: $SESSION_ID${NC}"
echo ""

# Prompt for OTP
echo -e "${YELLOW}Check console log for OTP code${NC}"
read -p "Enter OTP: " OTP
echo ""

# Test 4: Verify OTP
echo -e "${YELLOW}Test 4: Verify OTP${NC}"
curl -s -X POST $API_URL/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d "{
    \"sessionId\": \"$SESSION_ID\",
    \"otp\": \"$OTP\"
  }" | jq .
echo ""

# Test 5: Register
echo -e "${YELLOW}Test 5: Register (Pregnant)${NC}"
RESPONSE=$(curl -s -X POST $API_URL/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"phone\": \"0988123456\",
    \"name\": \"Nguyen Thi A\",
    \"password\": \"password123\",
    \"role\": \"pregnant\",
    \"sessionId\": \"$SESSION_ID\",
    \"otp\": \"$OTP\"
  }")
echo $RESPONSE | jq .

# Extract tokens
ACCESS_TOKEN=$(echo $RESPONSE | jq -r '.data.accessToken')
REFRESH_TOKEN=$(echo $RESPONSE | jq -r '.data.refreshToken')
USER_ID=$(echo $RESPONSE | jq -r '.data.user.id')
echo -e "${GREEN}Access Token: ${ACCESS_TOKEN:0:50}...${NC}"
echo -e "${GREEN}User ID: $USER_ID${NC}"
echo ""

# Test 6: Get Profile
echo -e "${YELLOW}Test 6: Get Profile${NC}"
curl -s $API_URL/mother/profile \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq .
echo ""

# Test 7: Update Pregnancy Info
echo -e "${YELLOW}Test 7: Update Pregnancy Info${NC}"
curl -s -X POST $API_URL/mother/pregnancy-info \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dueDate": "2025-12-31",
    "conceptionDate": "2025-04-01"
  }' | jq .
echo ""

# Test 8: Get Pregnancy Stats
echo -e "${YELLOW}Test 8: Get Pregnancy Stats${NC}"
curl -s $API_URL/mother/pregnancy-stats \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq .
echo ""

# Test 9: Create Post
echo -e "${YELLOW}Test 9: Create Post${NC}"
RESPONSE=$(curl -s -X POST $API_URL/posts \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hom nay em cam thay rat khoe! #pregnancy #health",
    "visibility": "public",
    "tags": ["pregnancy", "health"],
    "category": "health"
  }')
echo $RESPONSE | jq .

# Extract postId
POST_ID=$(echo $RESPONSE | jq -r '.data.post._id')
echo -e "${GREEN}Post ID: $POST_ID${NC}"
echo ""

# Test 10: Get Posts Feed
echo -e "${YELLOW}Test 10: Get Posts Feed${NC}"
curl -s "$API_URL/posts?page=1&limit=5" | jq .
echo ""

# Test 11: Get Single Post
echo -e "${YELLOW}Test 11: Get Single Post${NC}"
curl -s $API_URL/posts/$POST_ID | jq .
echo ""

# Test 12: Like Post
echo -e "${YELLOW}Test 12: Like Post${NC}"
curl -s -X POST $API_URL/posts/$POST_ID/like \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq .
echo ""

# Test 13: Add Comment
echo -e "${YELLOW}Test 13: Add Comment${NC}"
curl -s -X POST $API_URL/posts/$POST_ID/comments \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Chuc mung ban!"
  }' | jq .
echo ""

# Test 14: Get Comments
echo -e "${YELLOW}Test 14: Get Comments${NC}"
curl -s "$API_URL/posts/$POST_ID/comments?page=1&limit=5" | jq .
echo ""

# Test 15: Bookmark Post
echo -e "${YELLOW}Test 15: Bookmark Post${NC}"
curl -s -X POST $API_URL/posts/$POST_ID/bookmark \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "collectionName": "Favorites",
    "notes": "Bai viet hay"
  }' | jq .
echo ""

# Test 16: Get Bookmarks
echo -e "${YELLOW}Test 16: Get Bookmarks${NC}"
curl -s "$API_URL/bookmarks?page=1&limit=5" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq .
echo ""

# Test 17: Get Notifications
echo -e "${YELLOW}Test 17: Get Notifications${NC}"
curl -s "$API_URL/notifications?page=1&limit=5" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq .
echo ""

# Test 18: Refresh Token
echo -e "${YELLOW}Test 18: Refresh Token${NC}"
curl -s -X POST $API_URL/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"$REFRESH_TOKEN\"
  }" | jq .
echo ""

# Test 19: Logout
echo -e "${YELLOW}Test 19: Logout${NC}"
curl -s -X POST $API_URL/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"$REFRESH_TOKEN\"
  }" | jq .
echo ""

echo "========================================="
echo -e "${GREEN}ALL TESTS COMPLETED!${NC}"
echo "========================================="

