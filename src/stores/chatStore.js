import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useChatStore = defineStore('chat', () => {
  // State - дефолты сгенерил chatGPT
  const messages = ref([])
  const currentUser = ref({
    id: 'user-1',
    name: 'Вы',
    avatar: '👤'
  })
  const typingUsers = ref([])
  const onlineUsers = ref([
    { id: 'user-2', name: 'Анна Петрова', avatar: '👩', status: 'online' },
    { id: 'user-3', name: 'Иван Сидоров', avatar: '👨', status: 'online' },
    { id: 'user-4', name: 'Мария Козлова', avatar: '👩‍🦰', status: 'away' },
    { id: 'user-5', name: 'Дмитрий Волков', avatar: '👨‍💼', status: 'offline' }
  ])

  const unreadMessagesCount = computed(() => 
    messages.value.filter(m => !m.read && m.userId !== currentUser.value.id).length
  )

  const sortedMessages = computed(() => 
    [...messages.value].sort((a, b) => a.timestamp - b.timestamp)
  )

  function addMessage(messageData) {
    const message = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      read: messageData.userId === currentUser.value.id,
      ...messageData
    }
    
    messages.value.push(message)
    return message
  }

  function sendMessage(text) {
    if (!text.trim()) return null
    
    const message = addMessage({
      userId: currentUser.value.id,
      userName: currentUser.value.name,
      userAvatar: currentUser.value.avatar,
      text: text.trim(),
      type: 'text'
    })

    return message
  }

  function receiveMessage(messageData) {
    const message = addMessage(messageData)
    
    playMessageSound()
    
    return message
  }

  function markMessagesAsRead() {
    messages.value.forEach(m => {
      if (m.userId !== currentUser.value.id) {
        m.read = true
      }
    })
  }

  function setUserTyping(userId, isTyping) {
    const index = typingUsers.value.indexOf(userId)
    
    if (isTyping && index === -1) {
      typingUsers.value.push(userId)
    } else if (!isTyping && index > -1) {
      typingUsers.value.splice(index, 1)
    }
  }

  function getUserById(userId) {
    if (userId === currentUser.value.id) return currentUser.value
    return onlineUsers.value.find(u => u.id === userId)
  }

  function clearChat() {
    messages.value = []
  }

  function playMessageSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.frequency.value = 600
    oscillator.type = 'sine'
    
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.15)
  }

  return {
    messages,
    currentUser,
    typingUsers,
    onlineUsers,
    unreadMessagesCount,
    sortedMessages,
    addMessage,
    sendMessage,
    receiveMessage,
    markMessagesAsRead,
    setUserTyping,
    getUserById,
    clearChat
  }
})

