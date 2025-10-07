/**
 * Script để clear AsyncStorage
 * Chạy: node scripts/clear-storage.js
 */

const { execSync } = require('child_process');

console.log('🧹 Clearing AsyncStorage...\n');

try {
  // Clear AsyncStorage trên Android emulator
  console.log('📱 Clearing Android AsyncStorage...');
  execSync('adb shell pm clear host.exp.exponent', { stdio: 'inherit' });
  console.log('✅ Android AsyncStorage cleared!\n');
  
  console.log('🎉 Done! Restart the app to see onboarding again.');
} catch (error) {
  console.error('❌ Error:', error.message);
  console.log('\n💡 Alternative: Uninstall and reinstall the Expo Go app on your device/emulator.');
}

