<template>
  <div v-if="isOpen" class="notification-panel">
    <div class="panel-header">
      <h3>Уведомления</h3>
      <div class="header-actions">
        <button 
          v-if="notificationStore.unreadCount > 0" 
          @click="notificationStore.markAllAsRead"
          class="action-btn"
          title="Отметить все как прочитанные"
        >
          ✓
        </button>
        <button 
          v-if="notifications.length > 0"
          @click="notificationStore.clearAll"
          class="action-btn"
          title="Очистить все"
        >
          🗑️
        </button>
        <button @click="emit('close')" class="action-btn close-btn" title="Закрыть">
          ✕
        </button>
      </div>
    </div>

    <div class="panel-body">
      <div v-if="notifications.length === 0" class="empty-state">
        <div class="empty-icon">🔕</div>
        <p>Нет уведомлений</p>
      </div>

      <TransitionGroup name="notification-list" tag="div" v-else>
        <div 
          v-for="notification in notifications" 
          :key="notification.id"
          class="notification-item"
          :class="[
            `notification-${notification.type}`,
            { unread: !notification.read }
          ]"
          @click="handleNotificationClick(notification)"
        >
          <div class="notification-icon">{{ notification.icon }}</div>
          <div class="notification-content">
            <h4 class="notification-title">{{ notification.title }}</h4>
            <p class="notification-message">{{ notification.message }}</p>
            <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
          </div>
          <button 
            @click.stop="notificationStore.removeNotification(notification.id)"
            class="remove-btn"
            title="Удалить"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useNotificationStore } from '../stores/notificationStore'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const notificationStore = useNotificationStore()
const notifications = computed(() => notificationStore.notifications)

const handleNotificationClick = (notification) => {
  notificationStore.markAsRead(notification.id)
}

const formatTime = (timestamp) => {
  const now = new Date()
  const diff = now - new Date(timestamp)
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'только что'
  if (minutes < 60) return `${minutes} мин назад`
  if (hours < 24) return `${hours} ч назад`
  if (days < 7) return `${days} д назад`
  
  return new Date(timestamp).toLocaleDateString('ru-RU')
}
</script>

<style scoped>
.notification-panel {
  position: absolute;
  bottom: calc(100% + 1rem);
  right: 0;
  width: 400px;
  max-height: 600px;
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

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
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

.panel-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  background: transparent;
  border: none;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.close-btn {
  font-size: 1.25rem;
  font-weight: 600;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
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
  text-align: center;
  padding: 3rem 1rem;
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

.notification-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 12px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.notification-item:hover {
  background: var(--bg-secondary);
  transform: translateX(4px);
}

.notification-item.unread {
  background: #eff6ff;
  border-left: 3px solid var(--primary-color);
}

.notification-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
}

.notification-message {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.notification-time {
  font-size: 0.75rem;
  color: var(--text-tertiary);
}

.remove-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: transparent;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  color: var(--text-tertiary);
  opacity: 0;
  transition: all 0.2s ease;
}

.notification-item:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  background: var(--danger-color);
  color: white;
}

/* Notification type colors */
.notification-message.unread::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: var(--primary-color);
  border-radius: 50%;
}

/* Transition animations */
.notification-list-enter-active,
.notification-list-leave-active {
  transition: all 0.3s ease;
}

.notification-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.notification-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.notification-list-move {
  transition: transform 0.3s ease;
}

@media (max-width: 768px) {
  .notification-panel {
    width: calc(100vw - 2rem);
    max-width: 400px;
  }
}
</style>

