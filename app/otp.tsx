import { OTPScreen } from '@/components/otp';
import { useLocalSearchParams } from 'expo-router';

export default function OTPRoute() {
  const params = useLocalSearchParams<{
    phoneNumber?: string;
    fullName?: string;
    password?: string;
    sessionId?: string;
    role?: string;
  }>();

  return (
    <OTPScreen
      phoneNumber={params.phoneNumber}
      fullName={params.fullName}
      password={params.password}
      sessionId={params.sessionId}
      role={params.role}
    />
  );
}

