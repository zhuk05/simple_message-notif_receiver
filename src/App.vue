<template>
  <div class="app">
    <div class="container">
      <header class="app-header">
        <h1 class="app-title">
          <span class="title-icon">💬</span>
          Real-time Messages & Notifications
        </h1>
        <p class="app-subtitle">Система уведомлений и чата в реальном времени</p>
      </header>

      <div class="main-content">
        <div class="info-card">
          <h2>🎯 Возможности</h2>
          <ul>
            <li>📨 Уведомления в реальном времени</li>
            <li>💬 Чат с поддержкой нескольких пользователей</li>
            <li>👀 Индикатор печати</li>
            <li>🔔 Звуковые уведомления</li>
            <li>✅ Отметка прочитанных сообщений</li>
            <li>🌐 Статусы пользователей (онлайн/офлайн)</li>
          </ul>
        </div>

        <div class="controls-card">
          <h2>🎮 Управление</h2>
          <div class="control-buttons">
            <button 
              @click="toggleSimulator" 
              class="control-btn"
              :class="{ active: isSimulatorRunning }"
            >
              <span class="btn-icon">{{ isSimulatorRunning ? '⏸️' : '▶️' }}</span>
              {{ isSimulatorRunning ? 'Остановить симулятор' : 'Запустить симулятор' }}
            </button>
            
            <button 
              @click="sendTestNotification" 
              class="control-btn secondary"
            >
              <span class="btn-icon">🔔</span>
              Тестовое уведомление
            </button>
            
            <button 
              @click="sendTestMessage" 
              class="control-btn secondary"
            >
              <span class="btn-icon">💬</span>
              Тестовое сообщение
            </button>
          </div>

          <div class="stats">
            <div class="stat-item">
              <span class="stat-label">Уведомлений:</span>
              <span class="stat-value">{{ notificationStore.notifications.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Непрочитано:</span>
              <span class="stat-value highlight">{{ notificationStore.unreadCount }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Сообщений:</span>
              <span class="stat-value">{{ chatStore.messages.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Новых:</span>
              <span class="stat-value highlight">{{ chatStore.unreadMessagesCount }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="floating-buttons">
        <div class="button-wrapper">
          <NotificationBadge 
            :count="notificationStore.unreadCount"
            icon="🔔"
            :is-open="showNotifications"
            @toggle="toggleNotifications"
          />
          <NotificationPanel 
            :is-open="showNotifications"
            @close="showNotifications = false"
          />
        </div>

        <div class="button-wrapper">
          <NotificationBadge 
            :count="chatStore.unreadMessagesCount"
            icon="💬"
            :is-open="showChat"
            @toggle="toggleChat"
          />
          <ChatWindow 
            :is-open="showChat"
            @close="showChat = false"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from './stores/notificationStore'
import { useChatStore } from './stores/chatStore'
import { messageSimulator } from './services/messageSimulator'
import NotificationBadge from './components/NotificationBadge.vue'
import NotificationPanel from './components/NotificationPanel.vue'
import ChatWindow from './components/ChatWindow.vue'

const notificationStore = useNotificationStore()
const chatStore = useChatStore()

const showNotifications = ref(false)
const showChat = ref(false)
const isSimulatorRunning = ref(false)

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  if (showChat.value) {
    showChat.value = false
  }
}

const toggleChat = () => {
  showChat.value = !showChat.value
  if (showNotifications.value) {
    showNotifications.value = false
  }
}

const toggleSimulator = () => {
  if (isSimulatorRunning.value) {
    messageSimulator.stop()
    isSimulatorRunning.value = false
  } else {
    messageSimulator.start()
    isSimulatorRunning.value = true
  }
}

const sendTestNotification = () => {
  messageSimulator.sendTestNotification()
}

const sendTestMessage = () => {
  messageSimulator.sendTestMessage()
}

// Close panels when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.button-wrapper')) {
    showNotifications.value = false
    showChat.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // Welcome notification
  notificationStore.addNotification({
    type: 'system',
    title: 'Добро пожаловать!',
    message: 'Запустите симулятор для получения уведомлений и сообщений',
    icon: '👋',
    autoRemove: false
  })
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  messageSimulator.stop()
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  padding: 2rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.app-header {
  text-align: center;
  margin-bottom: 3rem;
  color: white;
}

.app-title {
  font-size: 3rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  animation: fadeIn 0.6s ease;
}

.title-icon {
  font-size: 3.5rem;
  animation: bounce 2s infinite;
}

.app-subtitle {
  font-size: 1.25rem;
  margin: 0;
  opacity: 0.9;
  animation: fadeIn 0.8s ease;
}

.main-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 8rem;
}

.info-card,
.controls-card {
  background: var(--bg-primary);
  padding: 2rem;
  border-radius: 20px;
  box-shadow: var(--shadow-xl);
  animation: slideIn 0.5s ease;
}

.info-card h2,
.controls-card h2 {
  margin: 0 0 1.5rem 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
}

.info-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info-card li {
  padding: 0.75rem 0;
  font-size: 1.05rem;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.info-card li:last-child {
  border-bottom: none;
}

.control-buttons {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.control-btn {
  padding: 1rem 1.5rem;
  font-size: 1rem;
  font-weight: 500;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: var(--primary-color);
  color: white;
  box-shadow: var(--shadow-md);
}

.control-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.control-btn.active {
  background: var(--danger-color);
}

.control-btn.secondary {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.control-btn.secondary:hover {
  background: var(--text-tertiary);
  color: white;
}

.btn-icon {
  font-size: 1.25rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  background: var(--bg-secondary);
  padding: 1rem;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-value.highlight {
  color: var(--primary-color);
}

.floating-buttons {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  gap: 1rem;
  z-index: 999;
}

.button-wrapper {
  position: relative;
}

@media (max-width: 768px) {
  .app {
    padding: 1rem;
  }

  .app-title {
    font-size: 2rem;
    flex-direction: column;
    gap: 0.5rem;
  }

  .title-icon {
    font-size: 2.5rem;
  }

  .app-subtitle {
    font-size: 1rem;
  }

  .main-content {
    grid-template-columns: 1fr;
    gap: 1rem;
    margin-bottom: 6rem;
  }

  .info-card,
  .controls-card {
    padding: 1.5rem;
  }

  .stats {
    grid-template-columns: 1fr;
  }

  .floating-buttons {
    bottom: 1rem;
    right: 1rem;
    gap: 0.75rem;
  }
}

@media (max-width: 480px) {
  .floating-buttons {
    flex-direction: column;
  }
}
</style>

