import { OTPScreen } from '@/components/otp';
import { useLocalSearchParams } from 'expo-router';

export default function OTPRoute() {
  const params = useLocalSearchParams<{
    phoneNumber?: string;
    fullName?: string;
    password?: string;
    sessionId?: string;
    role?: string;
    isSocialLogin?: string;
    provider?: string;
    socialId?: string;
    name?: string;
    email?: string;
    avatar?: string;
  }>();

  return (
    <OTPScreen
      phoneNumber={params.phoneNumber}
      fullName={params.fullName}
      password={params.password}
      sessionId={params.sessionId}
      role={params.role}
      isSocialLogin={params.isSocialLogin}
      provider={params.provider}
      socialId={params.socialId}
      name={params.name}
      email={params.email}
      avatar={params.avatar}
    />
  );
}

