/**
 * Network Debug Panel
 * Component để debug network connectivity và social auth
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { socialAuthService } from '@/services/social-auth.service';
import { testCurrentAPIConfig, autoDetectBackendIP } from '@/services/network-utils';
import { runSocialAuthTests } from '@/scripts/test-social-auth';

interface NetworkStatus {
  isConnected: boolean;
  baseURL: string;
  message: string;
  suggestions?: string[];
  lastChecked?: Date;
}

export const NetworkDebugPanel: React.FC = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);

  /**
   * Test network connectivity
   */
  const testNetworkConnectivity = async () => {
    setIsLoading(true);
    try {
      const result = await testCurrentAPIConfig();
      setNetworkStatus({
        isConnected: result.success,
        baseURL: result.baseURL,
        message: result.message,
        suggestions: result.suggestions,
        lastChecked: new Date(),
      });
    } catch (error: any) {
      setNetworkStatus({
        isConnected: false,
        baseURL: 'Unknown',
        message: `Error: ${error.message}`,
        lastChecked: new Date(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Auto-detect working IP
   */
  const autoDetectIP = async () => {
    setIsLoading(true);
    try {
      const workingIP = await autoDetectBackendIP();
      
      if (workingIP) {
        Alert.alert(
          'IP Detected',
          `Found working IP: ${workingIP}\n\nUpdate api.ts with:\nhttp://${workingIP}:5001/api`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'No Working IP',
          'Could not find any working IP address.\n\nPlease check:\n• Backend server is running\n• Same WiFi network\n• Firewall settings',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', `Auto-detect failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Run full system tests
   */
  const runFullTests = async () => {
    setIsLoading(true);
    try {
      const results = await runSocialAuthTests();
      setTestResults(results);
      
      const allPassed = Object.values(results).every(result => result);
      
      Alert.alert(
        'Test Results',
        allPassed ? 'All tests passed! 🎉' : 'Some tests failed. Check console for details.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Error', `Tests failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Test social auth connection
   */
  const testSocialAuth = async () => {
    setIsLoading(true);
    try {
      const result = await socialAuthService.testConnection();
      
      Alert.alert(
        'Social Auth Test',
        `Status: ${result.success ? 'Success' : 'Failed'}\n\n${result.message}`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Error', `Social auth test failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-test on mount
  useEffect(() => {
    testNetworkConnectivity();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Network Debug Panel</Text>
      
      {/* Network Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Network Status</Text>
        
        {networkStatus && (
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusIndicator,
              { backgroundColor: networkStatus.isConnected ? '#4CAF50' : '#F44336' }
            ]} />
            <View style={styles.statusText}>
              <Text style={styles.statusMessage}>{networkStatus.message}</Text>
              <Text style={styles.statusDetails}>Base URL: {networkStatus.baseURL}</Text>
              {networkStatus.lastChecked && (
                <Text style={styles.statusDetails}>
                  Last checked: {networkStatus.lastChecked.toLocaleTimeString()}
                </Text>
              )}
            </View>
          </View>
        )}
        
        {networkStatus?.suggestions && (
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsTitle}>Suggestions:</Text>
            {networkStatus.suggestions.map((suggestion, index) => (
              <Text key={index} style={styles.suggestionItem}>• {suggestion}</Text>
            ))}
          </View>
        )}
      </View>

      {/* Test Results */}
      {testResults && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Test Results</Text>
          <View style={styles.testResults}>
            <Text style={styles.testResult}>
              Backend: {testResults.backend ? '✅' : '❌'}
            </Text>
            <Text style={styles.testResult}>
              Social Auth: {testResults.socialAuth ? '✅' : '❌'}
            </Text>
            <Text style={styles.testResult}>
              Apple Sign In: {testResults.apple ? '✅' : '❌'}
            </Text>
            <Text style={styles.testResult}>
              Google Config: {testResults.google ? '✅' : '❌'}
            </Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.button}
          onPress={testNetworkConnectivity}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Network</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testSocialAuth}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Test Social Auth</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={autoDetectIP}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Auto-detect IP</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={runFullTests}
          disabled={isLoading}
        >
          <Text style={[styles.buttonText, styles.primaryButtonText]}>
            Run Full Tests
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Testing...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
    marginTop: 2,
  },
  statusText: {
    flex: 1,
  },
  statusMessage: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  statusDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  suggestions: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fff3cd',
    borderRadius: 4,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  suggestionItem: {
    fontSize: 12,
    color: '#856404',
    marginBottom: 2,
  },
  testResults: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  testResult: {
    fontSize: 12,
    padding: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
  },
  primaryButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  primaryButtonText: {
    fontWeight: '600',
  },
  loading: {
    alignItems: 'center',
    marginTop: 16,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
  },
});
