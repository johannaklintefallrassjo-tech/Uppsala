<template>
  <div class="chat-page">
    <router-link to="/" class="btn-back-home">
      ← {{ t.Tillbaka }}
    </router-link>

    <img
      @click="toggleLanguage"
      :src="language === 'sv' ? '/img/uk_flag.webp' : '/img/sweden_flag.webp'"
      :alt="t.flagAlt"
      class="language_flag"
    />

    <div v-if="!isLoggedIn" class="chat-landing">
      <div class="chat-info">
        <div class="status-badge">
          <span class="status-dot"></span>
          {{ t.chat_online }}
        </div>

        <h1>
          {{ t.chat_heading }}
        </h1>

        <p class="info-lead">
          {{ t.chat_subtitle }}
        </p>

        <ul class="info-list">
          <li>
            <strong>{{ t.chat_teachers_title }}</strong>
            {{ t.chat_teachers_desc }}
          </li>
          <li>
            <strong>{{t.chat_students_title}}</strong>
            {{ t.chat_students_desc }}
          </li>
        </ul>

        <div class="opening-hours">
          <span>🕒</span>
          <span>
            {{t.chat_hours}}
          </span>
        </div>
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
          <div class="header-title-row">
            <span class="status-dot"></span>
            <h2>{{ t.rum }} {{ roomLabel }}</h2>
          </div>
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
      this.messages.push(msg)
      this.scrollToBottom()
    })
  },
  methods: {
    toggleLanguage() {
      this.language = this.language === 'sv' ? 'en' : 'sv'
      localStorage.setItem('language', this.language)
    },
    joinChat() {
      if (!this.name.trim()) return
      this.messages = []
      this.isLoggedIn = true

      socket.emit('joinChat', {
        room: this.room,
        name: this.name.trim(),
        role: this.role
      })
    },
    sendMessage() {
      if (!this.newMessage.trim()) return

      socket.emit('sendChatMessage', {
        room: this.room,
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
  background: radial-gradient(circle at top right, #284940 0%, #1F3A33 65%);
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
  max-width: 1020px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 56px;
  align-items: center;
}

.chat-info {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 6px 14px;
  border-radius: 999px;
  background-color: rgba(154, 176, 153, 0.14);
  border: 1px solid rgba(154, 176, 153, 0.35);
  color: #DCE5D8;
  font-size: 0.82rem;
  font-weight: 600;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background-color: #4ADE80;
  box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7);
  animation: pulse 2s infinite;
  flex-shrink: 0;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7); }
  70% { box-shadow: 0 0 0 8px rgba(74, 222, 128, 0); }
  100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
}

.chat-info h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2.2rem, 4vw, 3.2rem);
  font-weight: 400;
  line-height: 1.12;
  margin: 0;
  color: #F7F3EB;
}

.info-lead {
  margin: 0;
  color: #DCE5D8;
  font-size: 1.05rem;
  line-height: 1.6;
}

.info-list {
  list-style: none;
  padding: 0;
  margin: 4px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-list li {
  position: relative;
  padding-left: 20px;
  color: #DCE5D8;
  font-size: 0.95rem;
  line-height: 1.5;
}

.info-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #9AB099;
  font-weight: 700;
}

.info-list strong {
  color: #F7F3EB;
}

.opening-hours {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #9AB099;
  font-size: 0.88rem;
  font-weight: 500;
  margin-top: 4px;
}

.chat-card {
  width: 100%;
  background-color: #394C45;
  border: 1.5px solid #4E6558;
  border-radius: 18px;
  padding: 32px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
}

.login-box {
  text-align: left;
}

.login-box h2,
.chat-header h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  margin: 0;
  font-size: 1.8rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #DCE5D8;
}

.form-group input,
.form-group select {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid #76886B;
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

.header-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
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
  border-radius: 14px;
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
  border-radius: 999px;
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
  border-radius: 10px;
  border: 1.5px solid #76886B;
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
  padding: 13px 22px;
  border-radius: 10px;
  border: none;
  background-color: #9AB099;
  color: #1F3A33;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background-color: #F7F3EB;
  transform: translateY(-1px);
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

.language_flag {
  position: fixed;
  bottom: 24px;
  left: 30px;
  z-index: 9999;
  width: 90px;
  height: 63px;
  padding: 10px;
  box-sizing: content-box;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.language_flag:hover {
  transform: scale(1.05);
}
</style>