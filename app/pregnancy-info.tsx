import { PregnancyInfoScreen } from '@/components/pregnancy-info';
import { useLocalSearchParams } from 'expo-router';

export default function PregnancyInfoRoute() {
  const params = useLocalSearchParams<{
    phoneNumber?: string;
    fullName?: string;
    password?: string;
    sessionId?: string;
  }>();

  return (
    <PregnancyInfoScreen
      phoneNumber={params.phoneNumber}
      fullName={params.fullName}
      password={params.password}
      sessionId={params.sessionId}
    />
  );
}

