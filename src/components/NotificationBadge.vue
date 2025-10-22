<template>
  <div class="notification-badge">
    <button class="badge-button" @click="togglePanel" :class="{ active: isOpen }">
      <span class="icon">{{ icon }}</span>
      <span v-if="count > 0" class="badge-count">{{ displayCount }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: {
    type: Number,
    default: 0
  },
  icon: {
    type: String,
    default: '🔔'
  },
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle'])

const displayCount = computed(() => {
  return props.count > 99 ? '99+' : props.count
})

const togglePanel = () => {
  emit('toggle')
}
</script>

<style scoped>
.notification-badge {
  position: relative;
  display: inline-block;
}

.badge-button {
  position: relative;
  background: var(--bg-primary);
  border: none;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.badge-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.badge-button.active {
  background: var(--primary-color);
  color: white;
}

.badge-button.active .badge-count {
  background: white;
  color: var(--primary-color);
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-count {
  position: absolute;
  top: -8px;
  right: -8px;
  background: var(--danger-color);
  color: white;
  border-radius: 10px;
  padding: 0.125rem 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 20px;
  text-align: center;
  animation: badgePop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

@keyframes badgePop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>

