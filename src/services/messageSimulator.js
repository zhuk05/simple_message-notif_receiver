import { useNotificationStore } from '../stores/notificationStore'
import { useChatStore } from '../stores/chatStore'

class MessageSimulator {
  constructor() {
    this.intervalId = null
    this.isRunning = false
    this.notificationStore = null
    this.chatStore = null
  }

  // Примеры уведомлений - сгенерил chatGPT
  getRandomNotification() {
    const notifications = [
      {
        type: 'message',
        title: 'Новое сообщение',
        message: 'Анна Петрова отправила вам сообщение',
        icon: '💬',
        autoRemove: false
      },
      {
        type: 'mention',
        title: 'Вас упомянули',
        message: 'Иван Сидоров упомянул вас в комментарии',
        icon: '@',
        autoRemove: false
      },
      {
        type: 'like',
        title: 'Новый лайк',
        message: 'Мария Козлова оценила ваш пост',
        icon: '❤️',
        autoRemove: true
      },
      {
        type: 'follow',
        title: 'Новый подписчик',
        message: 'Дмитрий Волков подписался на вас',
        icon: '👥',
        autoRemove: true
      },
      {
        type: 'system',
        title: 'Системное уведомление',
        message: 'Обновление системы завершено успешно',
        icon: '⚙️',
        autoRemove: true
      },
      {
        type: 'warning',
        title: 'Предупреждение',
        message: 'Осталось 10% места на диске',
        icon: '⚠️',
        autoRemove: false
      },
      {
        type: 'success',
        title: 'Успешно',
        message: 'Ваш файл успешно загружен',
        icon: '✅',
        autoRemove: true
      }
    ]

    return notifications[Math.floor(Math.random() * notifications.length)]
  }

  // Примеры сообщений чата - сгенерил chatGPT
  getRandomChatMessage() {
    const users = [
      { id: 'user-2', name: 'Анна Петрова', avatar: '👩' },
      { id: 'user-3', name: 'Иван Сидоров', avatar: '👨' },
      { id: 'user-4', name: 'Мария Козлова', avatar: '👩‍🦰' },
      { id: 'user-5', name: 'Дмитрий Волков', avatar: '👨‍💼' }
    ]

    const messages = [
      'Привет! Как дела?',
      'Отличная работа!',
      'Можем обсудить проект?',
      'Спасибо за помощь!',
      'Созвонимся позже?',
      'Отправил документы на почту',
      'Получил твое сообщение',
      'Завтра встречаемся?',
      'Посмотри, пожалуйста, мой код',
      'Отличная идея! 💡',
      'Когда будет готово?',
      'Уже работаю над этим',
      'Нужна твоя консультация',
      'Все понятно, спасибо!',
      'Давай обсудим детали'
    ]

    const user = users[Math.floor(Math.random() * users.length)]
    const message = messages[Math.floor(Math.random() * messages.length)]

    return {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      text: message,
      type: 'text'
    }
  }

  simulateTyping(userId, duration = 3000) {
    if (!this.chatStore) return

    this.chatStore.setUserTyping(userId, true)
    
    setTimeout(() => {
      this.chatStore.setUserTyping(userId, false)
    }, duration)
  }

  start() {
    if (this.isRunning) return

    this.notificationStore = useNotificationStore()
    this.chatStore = useChatStore()
    this.isRunning = true

    const generateNotification = () => {
      if (!this.isRunning) return

      const notification = this.getRandomNotification()
      this.notificationStore.addNotification(notification)

      const nextDelay = 8000 + Math.random() * 7000
      setTimeout(generateNotification, nextDelay)
    }

    const generateMessage = () => {
      if (!this.isRunning) return

      const messageData = this.getRandomChatMessage()
      
      this.simulateTyping(messageData.userId, 2000)
      
      setTimeout(() => {
        if (this.isRunning) {
          this.chatStore.receiveMessage(messageData)
          
          this.notificationStore.addNotification({
            type: 'message',
            title: 'Новое сообщение',
            message: `${messageData.userName}: ${messageData.text}`,
            icon: messageData.userAvatar,
            autoRemove: false
          })
        }
      }, 2000)

      const nextDelay = 5000 + Math.random() * 7000
      setTimeout(generateMessage, nextDelay)
    }

    setTimeout(generateNotification, 3000)
    setTimeout(generateMessage, 5000)

    console.log('📡 Message Simulator started')
  }

  stop() {
    this.isRunning = false
    console.log('📡 Message Simulator stopped')
  }

  sendTestNotification() {
    if (!this.notificationStore) {
      this.notificationStore = useNotificationStore()
    }
    
    const notification = this.getRandomNotification()
    this.notificationStore.addNotification(notification)
  }

  sendTestMessage() {
    if (!this.chatStore) {
      this.chatStore = useChatStore()
    }
    
    const messageData = this.getRandomChatMessage()
    this.chatStore.receiveMessage(messageData)
  }
}

export const messageSimulator = new MessageSimulator()

