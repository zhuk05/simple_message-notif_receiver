<template> <!-- вёрстку чата сгенерил chatGPT -->
  <div v-if="isOpen" class="chat-window">
    <div class="chat-header">
      <div class="chat-header-info">
        <h3>Чат</h3>
        <span class="online-status">
          <span class="status-dot"></span>
          {{ chatStore.onlineUsers.filter(u => u.status === 'online').length }} онлайн
        </span>
      </div>
      <div class="header-actions">
        <button @click="chatStore.clearChat" class="action-btn" title="Очистить чат">
          🗑️
        </button>
        <button @click="emit('close')" class="action-btn close-btn" title="Закрыть">
          ✕
        </button>
      </div>
    </div>

    <div class="chat-body" ref="chatBodyRef">
      <div v-if="messages.length === 0" class="empty-state">
        <div class="empty-icon">💬</div>
        <p>Начните общение!</p>
      </div>

      <TransitionGroup name="message-list" tag="div" v-else>
        <div 
          v-for="message in messages" 
          :key="message.id"
          class="message"
          :class="{ 'message-own': message.userId === chatStore.currentUser.id }"
        >
          <div class="message-avatar">{{ message.userAvatar }}</div>
          <div class="message-content">
            <div class="message-header">
              <span class="message-author">{{ message.userName }}</span>
              <span class="message-time">{{ formatTime(message.timestamp) }}</span>
            </div>
            <div class="message-text">{{ message.text }}</div>
          </div>
        </div>
      </TransitionGroup>

      <div v-if="typingUsers.length > 0" class="typing-indicator">
        <div class="typing-avatar">{{ getTypingUserAvatar() }}</div>
        <div class="typing-content">
          <span class="typing-text">{{ getTypingText() }}</span>
          <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </div>

    <div class="chat-footer">
      <div class="online-users">
        <div 
          v-for="user in chatStore.onlineUsers" 
          :key="user.id"
          class="user-avatar"
          :class="`status-${user.status}`"
          :title="`${user.name} - ${getStatusText(user.status)}`"
        >
          {{ user.avatar }}
        </div>
      </div>
      
      <form @submit.prevent="sendMessage" class="message-form">
        <input 
          v-model="messageText"
          type="text" 
          placeholder="Введите сообщение..."
          class="message-input"
          @focus="onInputFocus"
          @blur="onInputBlur"
        />
        <button 
          type="submit" 
          class="send-btn"
          :disabled="!messageText.trim()"
        >
          <span class="send-icon">📤</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useChatStore } from '../stores/chatStore'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const chatStore = useChatStore()
const messages = computed(() => chatStore.sortedMessages)
const typingUsers = computed(() => chatStore.typingUsers)

const messageText = ref('')
const chatBodyRef = ref(null)

const sendMessage = () => {
  if (messageText.value.trim()) {
    chatStore.sendMessage(messageText.value)
    messageText.value = ''
    scrollToBottom()
  }
}

const onInputFocus = () => {
  chatStore.markMessagesAsRead()
}

const onInputBlur = () => {
  // Could add typing indicator here
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatBodyRef.value) {
      chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
    }
  })
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

const getTypingUserAvatar = () => {
  if (typingUsers.value.length === 0) return ''
  const user = chatStore.getUserById(typingUsers.value[0])
  return user?.avatar || '👤'
}

const getTypingText = () => {
  if (typingUsers.value.length === 0) return ''
  if (typingUsers.value.length === 1) {
    const user = chatStore.getUserById(typingUsers.value[0])
    return `${user?.name || 'Пользователь'} печатает`
  }
  return `${typingUsers.value.length} человек печатают`
}

const getStatusText = (status) => {
  const statusMap = {
    online: 'В сети',
    away: 'Отошёл',
    offline: 'Не в сети'
  }
  return statusMap[status] || 'Неизвестно'
}

// Auto-scroll on new messages
watch(messages, () => {
  scrollToBottom()
}, { deep: true })

// Auto-scroll when chat opens
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    chatStore.markMessagesAsRead()
    nextTick(() => scrollToBottom())
  }
})
</script>

<style scoped>
.chat-window {
  position: absolute;
  bottom: calc(100% + 1rem);
  right: 0;
  width: 450px;
  height: 600px;
  background: var(--bg-primary);
  border-radius: 16px;
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: bottom right;
  z-index: 1000;
}

@keyframes slideUpFade {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border-bottom: 1px solid var(--border-color);
  background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
  color: white;
  animation: fadeInDown 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chat-header-info h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.online-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  opacity: 0.9;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: var(--success-color);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  color: white;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.close-btn {
  font-size: 1.25rem;
  font-weight: 600;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: var(--bg-secondary);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 1rem;
}

.message {
  display: flex;
  gap: 0.75rem;
  animation: slideIn 0.3s ease;
  margin-bottom: 1rem;
}

.message-own {
  flex-direction: row-reverse;
}

.message-avatar {
  font-size: 2rem;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-content {
  max-width: 70%;
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
}

.message-own .message-content {
  background: var(--primary-color);
  color: white;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.25rem;
}

.message-author {
  font-weight: 600;
  font-size: 0.875rem;
}

.message-own .message-author {
  color: rgba(255, 255, 255, 0.9);
}

.message-time {
  font-size: 0.75rem;
  color: var(--text-tertiary);
}

.message-own .message-time {
  color: rgba(255, 255, 255, 0.7);
}

.message-text {
  font-size: 0.95rem;
  line-height: 1.5;
  word-wrap: break-word;
}

.typing-indicator {
  display: flex;
  gap: 0.75rem;
  opacity: 0.7;
}

.typing-avatar {
  font-size: 2rem;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.typing-content {
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
}

.typing-text {
  font-size: 0.875rem;
  font-style: italic;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 0.25rem;
}

.typing-dots {
  display: flex;
  gap: 0.25rem;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  background: var(--text-tertiary);
  border-radius: 50%;
  animation: typing 1.4s infinite;
}

.typing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-6px);
    opacity: 1;
  }
}

.chat-footer {
  border-top: 1px solid var(--border-color);
  background: var(--bg-primary);
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.online-users {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-color);
  overflow-x: auto;
}

.user-avatar {
  position: relative;
  font-size: 1.5rem;
  flex-shrink: 0;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.user-avatar:hover {
  transform: scale(1.1);
}

.user-avatar::after {
  content: '';
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid white;
}

.user-avatar.status-online::after {
  background: var(--success-color);
}

.user-avatar.status-away::after {
  background: var(--warning-color);
}

.user-avatar.status-offline::after {
  background: var(--text-tertiary);
}

.message-form {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
}

.message-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid var(--border-color);
  border-radius: 12px;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.message-input:focus {
  border-color: var(--primary-color);
}

.send-btn {
  padding: 0.75rem 1.25rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:hover:not(:disabled) {
  background: var(--primary-hover);
  transform: translateY(-2px);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-icon {
  display: flex;
  align-items: center;
}

/* Transition animations */
.message-list-enter-active {
  transition: all 0.3s ease;
}

.message-list-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 768px) {
  .chat-window {
    width: calc(100vw - 2rem);
    max-width: 450px;
    height: 500px;
  }
}
</style>

