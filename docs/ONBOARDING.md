# Onboarding Screen Documentation

## Tổng quan

Màn hình Onboarding được thiết kế dựa trên Figma design với các tính năng:
- ✅ Swiper với nhiều slides
- ✅ Pagination dots
- ✅ Button "Next" và "Get Started"
- ✅ Skip button
- ✅ Lưu trạng thái với AsyncStorage
- ✅ Animation mượt mà
- ✅ Responsive design
- ✅ TypeScript support
- ✅ OOP architecture

## Cấu trúc thư mục

```
app/
  onboarding.tsx                    # Route cho onboarding screen
  _layout.tsx                       # Root layout với navigation logic

components/
  onboarding/
    OnboardingScreen.tsx            # Main container component
    OnboardingSlide.tsx             # Individual slide component
    OnboardingLogo.tsx              # Logo component với animation
    index.ts                        # Export file

constants/
  onboarding.ts                     # Constants (colors, dimensions, slides data)

types/
  onboarding.ts                     # TypeScript types

utils/
  onboarding-storage.ts             # AsyncStorage utilities

hooks/
  use-onboarding.ts                 # Custom hook để check onboarding status

assets/
  images/
    onboarding/
      logo-complete.svg             # Logo hoàn chỉnh
      logo-vector-*.svg             # Logo vectors
```

## Thiết kế từ Figma

### Màu sắc
- **Primary**: `#FF5256` (màu nền chính)
- **White**: `#FFFFFF` (text và UI elements)
- **Text Secondary**: `rgba(255, 255, 255, 0.8)` (description text)

### Kích thước
- **Design Width**: 393px (iPhone standard)
- **Design Height**: 852px
- **Logo**: 250x57px
- **Border Radius**: 24px (frame), 16px (button)

### Typography
- **Title**: 32px, Bold, White
- **Description**: 17px, Regular, White (80% opacity)
- **Button**: 17px, Bold, Primary color

## Cách sử dụng

### 1. Navigation Flow

App tự động kiểm tra trạng thái onboarding khi khởi động:

```typescript
// hooks/use-onboarding.ts
const { isLoading, shouldShowOnboarding } = useOnboarding();

// app/_layout.tsx
if (shouldShowOnboarding) {
  router.replace('/onboarding');
} else {
  router.replace('/(tabs)');
}
```

### 2. Thêm/Sửa Slides

Chỉnh sửa trong `constants/onboarding.ts`:

```typescript
export const ONBOARDING_SLIDES: OnboardingSlideData[] = [
  {
    id: '1',
    title: 'Welcome to Aubook',
    description: 'Discover a new way to manage your audiobooks',
    backgroundColor: '#FF5256',
  },
  // Thêm slides mới ở đây
];
```

### 3. Customize Colors

Chỉnh sửa trong `constants/onboarding.ts`:

```typescript
export const OnboardingColors = {
  primary: '#FF5256',
  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.8)',
};
```

### 4. Reset Onboarding (Testing)

Để test lại onboarding flow, sử dụng:

```typescript
import { resetOnboardingState } from '@/utils/onboarding-storage';

// Trong dev menu hoặc debug screen
await resetOnboardingState();
```

## Components

### OnboardingScreen

Main container component với:
- ScrollView horizontal với paging
- Pagination dots
- Next/Get Started button
- Skip button
- Home indicator (iOS style)

**Props**: Không có (self-contained)

### OnboardingSlide

Component cho mỗi slide:
- Logo với animation
- Title
- Description
- Background color

**Props**:
```typescript
interface OnboardingSlideProps {
  data: OnboardingSlideData;
  index: number;
}
```

### OnboardingLogo

Logo component với animation:
- Static mode (cho slides 2+)
- Animated mode (cho slide đầu tiên)

**Props**:
```typescript
interface OnboardingLogoProps {
  animated?: boolean;
  style?: any;
}
```

## Storage

### AsyncStorage Keys

```typescript
export const STORAGE_KEYS = {
  HAS_COMPLETED_ONBOARDING: '@aubook:hasCompletedOnboarding',
  LAST_VIEWED_SLIDE: '@aubook:lastViewedSlide',
};
```

### Utilities

```typescript
// Check if completed
const hasCompleted = await hasCompletedOnboarding();

// Mark as completed
await setOnboardingCompleted();

// Get/Set last viewed slide
const lastSlide = await getLastViewedSlide();
await setLastViewedSlide(2);

// Reset (for testing)
await resetOnboardingState();
```

## Responsive Design

Sử dụng scale functions để responsive:

```typescript
// constants/onboarding.ts
export const scaleSize = (size: number): number => {
  return Math.round(size * SCALE_WIDTH);
};

// Usage
fontSize: scaleSize(32),
paddingHorizontal: scaleSize(24),
```

## Animations

Sử dụng `react-native-reanimated` cho animations:

### Logo Animation
- Scale: 0 → 1.2 → 1 (spring)
- Opacity: 0 → 1 (spring with delay)

### Slide Content
- FadeInDown với delay 300ms

### Bottom Section
- FadeInDown với delay 400ms

## Testing

### Manual Testing Checklist

- [ ] Onboarding hiển thị lần đầu mở app
- [ ] Swipe giữa các slides hoạt động mượt
- [ ] Pagination dots cập nhật đúng
- [ ] Button "Next" chuyển slide
- [ ] Button "Get Started" ở slide cuối
- [ ] Button "Skip" hoạt động
- [ ] Sau khi complete, không hiển thị lại onboarding
- [ ] Logo animation chạy mượt
- [ ] Responsive trên nhiều kích thước màn hình
- [ ] Status bar màu trắng
- [ ] Home indicator hiển thị đúng

### Reset Onboarding

Để test lại từ đầu:

```typescript
// Trong React Native Debugger hoặc dev menu
import { resetOnboardingState } from '@/utils/onboarding-storage';
await resetOnboardingState();
// Reload app
```

## Troubleshooting

### Onboarding không hiển thị
- Check AsyncStorage: `@aubook:hasCompletedOnboarding` có giá trị `'true'` không
- Reset state với `resetOnboardingState()`

### Logo không hiển thị
- Check file path: `@/assets/images/onboarding/logo-complete.svg`
- Đảm bảo `react-native-svg` đã được cài đặt

### Navigation không hoạt động
- Check `app/_layout.tsx` có import đúng không
- Check `useOnboarding` hook hoạt động đúng

## Best Practices

1. **Giữ slides ngắn gọn**: 3-5 slides là tối ưu
2. **Content rõ ràng**: Title và description súc tích
3. **Animation tinh tế**: Không quá nhiều animation
4. **Performance**: Sử dụng `PureComponent` và `memo`
5. **Accessibility**: Thêm `accessibilityLabel` cho buttons
6. **Testing**: Test trên nhiều devices và screen sizes

## Future Enhancements

- [ ] Video background cho slides
- [ ] Lottie animations
- [ ] Gesture controls (swipe down to skip)
- [ ] Dark mode support
- [ ] Localization (i18n)
- [ ] Analytics tracking
- [ ] A/B testing different flows

