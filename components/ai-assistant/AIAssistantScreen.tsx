/**
 * AI Assistant Screen
 * Màn hình Trợ lý AI với giao diện chat và gợi ý câu hỏi
 */

import { BorderRadius, FontSizes, HomeColors, scaleSize, Spacing } from '@/constants/home';
import { chatService } from '@/services';
import type { ChatMessage } from '@/types/chat';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConversationHistoryScreen from './ConversationHistoryScreen';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface SuggestionCardProps {
  text: string;
  onPress?: () => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({ text, onPress }) => {
  return (
    <TouchableOpacity 
      style={styles.suggestionCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.suggestionText}>{text}</Text>
    </TouchableOpacity>
  );
};

export default function AIAssistantScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showMenu, setShowMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Load suggestions on mount
  useEffect(() => {
    loadSuggestions();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isTyping]);

  const loadSuggestions = async () => {
    try {
      const data = await chatService.getSuggestions();
      setSuggestions(data.suggestions);
    } catch (error: any) {
      console.warn('Using fallback suggestions:', error.message);
      // Fallback suggestions - service already handles this
      setSuggestions([
        'Đau lưng nhiều khi mang thai phải làm sao?',
        'Những thực phẩm cần tránh khi mang thai là gì?',
        'Làm sao để ngủ ngon khi bụng bắt đầu to?',
        'Mẹ bầu có thể nhuộm tóc, sơn móng tay không?',
      ]);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setInputText(suggestion);
    handleSendMessage(suggestion);
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputText.trim();
    if (!textToSend) return;

    // Clear input
    setInputText('');
    
    // Add user message immediately
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Show typing indicator
    setIsTyping(true);

    try {
      // Send to API
      const response = await chatService.sendMessage({
        conversationId: conversationId || undefined,
        message: textToSend,
      });

      // Update conversation ID if first message
      if (!conversationId) {
        setConversationId(response.conversation.id);
      }

      // Add assistant response
      setMessages(prev => [...prev, response.assistantMessage]);

      // Show emergency alert if detected
      if (response.isEmergency) {
        Alert.alert(
          '🚨 CẢNH BÁO KHẨN CẤP',
          'Phát hiện triệu chứng nghiêm trọng. Vui lòng gọi 115 hoặc đến bệnh viện ngay!',
          [{ text: 'Đã hiểu', style: 'cancel' }]
        );
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);
      Alert.alert(
        'Lỗi',
        error.message || 'Không thể gửi tin nhắn. Vui lòng thử lại.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header with gradient */}
      <View style={styles.header}>
        <LinearGradient
          colors={HomeColors.topGradient}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Trợ lý AI</Text>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => setShowMenu(true)}
          >
            <Image
              source={require('@/assets/images/ai-assistant/menu-icon.svg')}
              style={styles.menuIcon}
              contentFit="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuModal}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                // Create new conversation
                setMessages([]);
                setConversationId(null);
                Alert.alert('Cuộc trò chuyện mới', 'Đã bắt đầu cuộc trò chuyện mới!');
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color={HomeColors.primary} />
              <Text style={styles.menuItemText}>Cuộc trò chuyện mới</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowHistory(true);
              }}
            >
              <Ionicons name="time-outline" size={20} color={HomeColors.neutralMain} />
              <Text style={styles.menuItemText}>Lịch sử trò chuyện</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                if (messages.length > 0 && conversationId) {
                  Alert.alert(
                    'Xóa cuộc trò chuyện',
                    'Bạn có chắc muốn xóa cuộc trò chuyện này?',
                    [
                      { text: 'Hủy', style: 'cancel' },
                      { 
                        text: 'Xóa', 
                        style: 'destructive',
                        onPress: async () => {
                          try {
                            // Call API to delete conversation from database
                            await chatService.deleteConversation(conversationId);
                            console.log('Conversation deleted:', conversationId);
                            
                            // Clear local state
                            setMessages([]);
                            setConversationId(null);
                            
                            Alert.alert('Thành công', 'Đã xóa cuộc trò chuyện');
                          } catch (error: any) {
                            console.error('Failed to delete conversation:', error);
                            Alert.alert('Lỗi', 'Không thể xóa cuộc trò chuyện');
                          }
                        }
                      }
                    ]
                  );
                }
              }}
            >
              <MaterialCommunityIcons name="delete-outline" size={20} color="#FF5256" />
              <Text style={[styles.menuItemText, styles.menuItemDanger]}>
                Xóa cuộc trò chuyện
              </Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => setShowMenu(false)}
            >
              <Ionicons name="close-circle-outline" size={20} color={HomeColors.neutralMain} />
              <Text style={styles.menuItemText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Conversation History Modal */}
      <Modal
        visible={showHistory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistory(false)}
      >
        <ConversationHistoryScreen
          onSelectConversation={async (conversationId) => {
            try {
              console.log('Loading conversation:', conversationId);
              // Load messages from selected conversation
              const data = await chatService.getMessages(conversationId, 1, 50);
              console.log('Messages loaded:', data.messages.length);
              
              // Transform messages if needed
              const transformedMessages = data.messages.map(msg => ({
                ...msg,
                id: (msg as any)._id || msg.id,
              }));
              
              setMessages(transformedMessages);
              setConversationId(conversationId);
              setShowHistory(false);
            } catch (error: any) {
              console.error('Failed to load conversation:', error);
              console.error('Error details:', error.response?.data || error.message);
              Alert.alert('Lỗi', `Không thể tải cuộc trò chuyện: ${error.message}`);
            }
          }}
          onClose={() => setShowHistory(false)}
        />
      </Modal>

      {/* Content area */}
      <KeyboardAvoidingView 
        style={styles.contentContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView 
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            // Welcome screen (empty state)
            <>
              {/* AI Bot Icon */}
              <View style={styles.botIconContainer}>
                <Image
                  source={require('@/assets/images/ai-assistant/ai-bot-icon.svg')}
                  style={styles.botIcon}
                  contentFit="contain"
                />
              </View>

              {/* Welcome message */}
              <Text style={styles.botName}>Trợ lý AI Aubook</Text>
              <Text style={styles.botDescription}>
                Luôn ở đây, mọi lúc mọi nơi để lắng nghe và chia sẻ cùng mẹ bầu. 💕
              </Text>

              {/* Suggestions section */}
              <Text style={styles.suggestionTitle}>Gợi ý câu hỏi:</Text>
              <View style={styles.suggestionsContainer}>
                {suggestions.map((suggestion, index) => (
                  <SuggestionCard
                    key={index}
                    text={suggestion}
                    onPress={() => handleSuggestionPress(suggestion)}
                  />
                ))}
              </View>
            </>
          ) : (
            // Chat messages
            <>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              
              {/* Typing indicator */}
              {isTyping && <TypingIndicator />}
            </>
          )}
        </ScrollView>

      {/* Input area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          {/* <TouchableOpacity style={styles.addButton}>
            <Image
              source={require('@/assets/images/ai-assistant/add-icon.svg')}
              style={styles.inputIcon}
              contentFit="contain"
            />
          </TouchableOpacity> */}
          
          <TextInput
            style={styles.input}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor={HomeColors.neutralMain}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSendMessage()}
            returnKeyType="send"
            multiline
            maxLength={5000}
          />
          
          <TouchableOpacity 
            style={[
              styles.sendIconButton,
              (!inputText.trim() || isTyping) && styles.sendIconButtonDisabled
            ]}
            onPress={() => handleSendMessage()}
            disabled={!inputText.trim() || isTyping}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="arrow-up-circle" 
              size={scaleSize(32)} 
              color={(!inputText.trim() || isTyping) ? HomeColors.neutralMain : HomeColors.primary} 
            />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.disclaimer}>
          Lưu ý: Thông tin này không phải lời khuyên y tế!
        </Text>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HomeColors.white,
  },
  contentContainer: {
    flex: 1,
  },
  header: {
    position: 'relative',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: scaleSize(96),
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'android' ? Spacing.xl : Spacing.sm,
    paddingBottom: Spacing.md,
    height: scaleSize(96),
  },
  headerTitle: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    color: HomeColors.primary,
    lineHeight: scaleSize(24),
  },
  menuButton: {
    padding: Spacing.xs,
  },
  menuIcon: {
    width: scaleSize(24),
    height: scaleSize(24),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: scaleSize(28),
    paddingBottom: Spacing.xl,
  },
  botIconContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  botIcon: {
    width: scaleSize(64),
    height: scaleSize(64),
  },
  botName: {
    fontSize: FontSizes.title,
    fontWeight: '700',
    color: HomeColors.black,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: scaleSize(24),
  },
  botDescription: {
    fontSize: FontSizes.body03,
    fontWeight: '400',
    color: HomeColors.neutralMain,
    textAlign: 'center',
    lineHeight: scaleSize(24),
    marginBottom: scaleSize(42),
    paddingHorizontal: Spacing.xl,
  },
  suggestionTitle: {
    fontSize: FontSizes.subtitle03,
    fontWeight: '700',
    color: HomeColors.black,
    marginBottom: Spacing.sm,
    lineHeight: scaleSize(24),
  },
  suggestionsContainer: {
    gap: Spacing.sm,
  },
  suggestionCard: {
    borderWidth: 1,
    borderColor: HomeColors.neutralN03,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  suggestionText: {
    fontSize: FontSizes.body03,
    fontWeight: '400',
    color: HomeColors.neutralMain,
    lineHeight: scaleSize(24),
  },
  inputContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: HomeColors.white,
    borderTopWidth: 1,
    borderTopColor: HomeColors.neutralN02,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HomeColors.neutralN01,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: scaleSize(10),
    gap: scaleSize(10),
  },
  addButton: {
    padding: 0,
  },
  input: {
    flex: 1,
    fontSize: FontSizes.body03,
    color: HomeColors.black,
    lineHeight: scaleSize(24),
    paddingVertical: 0,
  },
  sendIconButton: {
    padding: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIconButtonDisabled: {
    opacity: 0.4,
  },
  inputIcon: {
    width: scaleSize(24),
    height: scaleSize(24),
  },
  disclaimer: {
    fontSize: FontSizes.caption,
    fontWeight: '500',
    color: HomeColors.neutralMain,
    textAlign: 'center',
    lineHeight: scaleSize(16),
  },
  // Menu Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: scaleSize(96 + 8), // Header height + spacing
    paddingRight: Spacing.lg,
  },
  menuModal: {
    backgroundColor: HomeColors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.xs,
    minWidth: scaleSize(200),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    gap: scaleSize(12),
  },
  menuItemText: {
    fontSize: FontSizes.body03,
    fontWeight: '400',
    color: HomeColors.black,
    lineHeight: scaleSize(24),
    flex: 1,
  },
  menuItemDanger: {
    color: '#FF5256',
  },
  menuDivider: {
    height: 1,
    backgroundColor: HomeColors.neutralN02,
    marginVertical: scaleSize(4),
  },
});
