import { CreatePostScreen } from '@/components/create-post';
import { Stack } from 'expo-router';

export default function CreatePost() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <CreatePostScreen />
    </>
  );
}

