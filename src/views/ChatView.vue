<template>

  <div class="chat-page">
    <router-link to="/" class="btn-back-home">
      ← {{ t.Tillbaka }}
    </router-link>

     <button
    type="button"
    class="lang-switch"
    @click="toggleLanguage"
    :aria-label="t.flagAlt"
  >
    <span :class="{ active: language === 'sv' }">SV</span>
    <span class="divider">|</span>
    <span :class="{ active: language === 'en' }">EN</span>
  </button>



    <div v-if="!isLoggedIn" class="chat-landing">
      <div class="chat-info">
        <span class="chat-eyebrow">{{ t.livechatt }} • {{ t.chat_online }}</span>

        <h1>{{ t.chat_heading }}</h1>

        <p class="info-lead">
          {{ t.chat_subtitle }}
        </p>

        <div class="info-blocks">
          <div class="info-block">
            <strong>{{ t.chat_teachers_title }}:</strong>
            <p>{{ t.chat_teachers_desc }}</p>
          </div>
          <div class="info-block">
            <strong>{{ t.chat_students_title }}:</strong>
            <p>{{ t.chat_students_desc }}</p>
          </div>
        </div>

        <p class="opening-hours">{{ t.chat_hours }}</p>
      </div>

      <div class="chat-card login-box">
        <h2>{{ t.livechatt }}</h2>

        <div class="form-group">
          <label>{{ t.ditt_namn }}:</label>
          <input
            v-model="name"
            type="text"
            :placeholder="t.skriv_namn"
            @keyup.enter="joinChat"
          />
        </div>

        <div class="form-group">
          <label>{{ t.valj_chattrum }}</label>
          <select v-model="room">
            <option value="Lärare">{{ t.chatta_larare }}</option>
            <option value="Studerande">{{ t.chatta_studenter }}</option>
          </select>
        </div>

        <button class="btn-primary" @click="joinChat" :disabled="!name.trim()">
          {{ t.ga_in_chatt }}
        </button>
      </div>
    </div>

    <div v-else class="chat-card chat-box">
      <div class="chat-header">
        <div>
          <h2>{{ t.rum }} {{ roomLabel }}</h2>
          <span class="user-info">
            {{ t.inloggad_som }} <strong>{{ name }}</strong> ({{ t.blivande_student }})
          </span>
        </div>
        <button class="btn-secondary" @click="isLoggedIn = false">
          {{ t.byt_rum }}
        </button>
      </div>

      <div class="messages-list" ref="messagesBox">
        <p v-if="messages.length === 0" class="empty-msg">
          {{ t.inga_meddelanden }}
        </p>

        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="[
            'message-bubble',
            {
              'system-msg': msg.system,
              'own-msg': !msg.system && msg.name === name && msg.role === role
            }
          ]"
        >
          <em v-if="msg.system">
            {{ msg.name }} ({{ msg.role === 'Blivande student' ? t.blivande_student : msg.role }}) {{ t.anslot_chatten }}
          </em>
          <template v-else>
            <div class="msg-meta">
              <span class="avatar">{{ msg.name.charAt(0).toUpperCase() }}</span>
              <strong>{{ msg.name }}</strong>
              <span class="role-badge">
                {{ msg.role === 'Blivande student' ? t.blivande_student : msg.role }}
              </span>
              <span class="msg-time">{{ msg.time }}</span>
            </div>
            <p class="msg-text">{{ msg.text }}</p>
          </template>
        </div>
      </div>

      <form class="chat-input-bar" @submit.prevent="sendMessage">
        <input
          v-model="newMessage"
          type="text"
          :placeholder="t.skriv_meddelande"
        />
        <button type="submit" class="btn-primary" :disabled="!newMessage.trim()">
          {{ t.skicka }}
        </button>
      </form>
    </div>
  </div>

  
</template>

<script>
import io from 'socket.io-client'
import translations from '@/data/translations.json'
const socket = io('localhost:3000')

export default {
  name: 'ChatView',
  data() {
    return {
      language: localStorage.getItem('language') || 'sv',
      isLoggedIn: false,
      name: '',
      role: 'Blivande student',
      room: 'Lärare',
      activeRoomId: '',
      messages: [],
      newMessage: ''
    }
  },
  computed: {
    t() {
      return translations[this.language] || {}
    },
    roomLabel() {
      const labels = {
        Lärare: this.t.chatta_larare,
        Studerande: this.t.chatta_studenter
      }
      return labels[this.room] || this.room
    }
  },
  created() {
    socket.on('chatHistory', (history) => {
      this.messages = history
      this.scrollToBottom()
    })
    socket.on('newChatMessage', (msg) => {
        if(msg.room && msg.room !== this.activeRoomId) return 
        this.messages.push(msg)
        this.scrollToBottom()
    })
  },
  beforeUnmount() {
  socket.off('chatHistory')
  socket.off('newChatMessage')
},
  methods: {
    toggleLanguage() {
      this.language = this.language === 'sv' ? 'en' : 'sv'
      localStorage.setItem('language', this.language)
    },
    joinChat() {
      if (!this.name.trim()) return
      this.activeRoomId = `${this.room}_${this.name.trim()}_${Date.now()}`
      this.messages = []
      this.isLoggedIn = true

      socket.emit('joinChat', {
        room: this.activeRoomId,
        category: this.room,
        name: this.name.trim(),
        role: this.role
      })
    },
    sendMessage() {
      if (!this.newMessage.trim()) return

      socket.emit('sendChatMessage', {
        room: this.activeRoomId,
        name: this.name.trim(),
        role: this.role,
        text: this.newMessage.trim()
      })
      this.newMessage = ''
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const box = this.$refs.messagesBox
        if (box) {
          box.scrollTop = box.scrollHeight
        }
      })
    }
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&display=swap');

.chat-page {
  min-height: 100vh;
  background-color: #1F3A33;
  color: #F7F3EB;
  font-family: 'DM Sans', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 24px 100px;
  box-sizing: border-box;
}

.btn-back-home {
  position: fixed;
  top: 24px;
  left: 30px;
  z-index: 110;
  padding: 8px 16px;
  border: 1px solid #76886B;
  border-radius: 10px;
  background-color: #394C45;
  color: #F7F3EB;
  font-size: 0.85rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-back-home:hover {
  background-color: #4E6558;
  border-color: #9AB099;
}

.chat-landing {
  width: 100%;
  max-width: 1000px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 56px;
  align-items: center;
}

.chat-info {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chat-eyebrow {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #9AB099;
}

.chat-info h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2.2rem, 4vw, 3.1rem);
  font-weight: 400;
  line-height: 1.12;
  margin: 0;
  color: #F7F3EB;
}

.info-lead {
  margin: 0;
  color: #DCE5D8;
  font-size: 1rem;
  line-height: 1.6;
}

.info-blocks {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
}

.info-block {
  padding: 14px 0;
  border-top: 1px solid #4E6558;
}

.info-block strong {
  display: block;
  color: #F7F3EB;
  font-size: 0.92rem;
  margin-bottom: 4px;
}

.info-block p {
  margin: 0;
  color: #DCE5D8;
  font-size: 0.9rem;
  line-height: 1.5;
}

.opening-hours {
  margin: 0;
  padding-top: 14px;
  border-top: 1px solid #4E6558;
  color: #9AB099;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

.chat-card {
  width: 100%;
  background-color: #394C45;
  border: 1px solid #76886B;
  border-radius: 10px;
  padding: 30px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.login-box {
  text-align: left;
}

.login-box h2,
.chat-header h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  margin: 0;
  font-size: 1.75rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.88rem;
  font-weight: 600;
  color: #DCE5D8;
}

.form-group input,
.form-group select {
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #76886B;
  background-color: #1F3A33;
  color: #F7F3EB;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #9AB099;
}

.chat-box {
  max-width: 760px;
  height: 76vh;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #4E6558;
  padding-bottom: 14px;
  text-align: left;
}

.user-info {
  font-size: 0.85rem;
  color: #DCE5D8;
}

.messages-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 8px;
}

.empty-msg {
  color: #9AB099;
  text-align: center;
  margin: auto;
}

.message-bubble {
  background-color: #475849;
  border: 1px solid #6E886B;
  padding: 12px 16px;
  border-radius: 10px;
  max-width: 78%;
  align-self: flex-start;
  text-align: left;
}

.message-bubble.own-msg {
  background-color: #4E6558;
  border-color: #9AB099;
  align-self: flex-end;
}

.message-bubble.system-msg {
  background: transparent;
  border: none;
  align-self: center;
  color: #9AB099;
  font-size: 0.85rem;
}

.msg-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  margin-bottom: 6px;
}

.avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background-color: #9AB099;
  color: #1F3A33;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.72rem;
}

.role-badge {
  background-color: #1F3A33;
  color: #9AB099;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
}

.msg-time {
  color: #DCE5D8;
  opacity: 0.7;
  margin-left: auto;
}

.msg-text {
  margin: 0;
  line-height: 1.5;
}

.chat-input-bar {
  display: flex;
  gap: 10px;
}

.chat-input-bar input {
  flex: 1;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #76886B;
  background-color: #1F3A33;
  color: #F7F3EB;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  outline: none;
}

.chat-input-bar input:focus {
  border-color: #9AB099;
}

.btn-primary {
  padding: 12px 22px;
  border-radius: 8px;
  border: none;
  background-color: #9AB099;
  color: #1F3A33;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background-color: #F7F3EB;
}

.btn-primary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid #76886B;
  background-color: #1F3A33;
  color: #F7F3EB;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background-color: #4E6558;
  border-color: #9AB099;
}



.lang-switch {
  position: fixed;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  top: 24px;
  left: 150px;
  padding: 6px 12px;
  background: rgba(31, 58, 51, 0.55);
  border: 1px solid rgba(154, 176, 153, 0.55);
  border-radius: 999px;
  color: #9AB099;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}

.lang-switch:hover {
  border-color: #F7F3EB;
}

.lang-switch .active {
  color: #F7F3EB;
  font-weight: 600;
}

.lang-switch .divider {
  opacity: 0.5;
}

 
</style>