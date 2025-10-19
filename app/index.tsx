/**
 * Index Route
 * Redirect to Select Account screen
 */

import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/select-account" />;
}

