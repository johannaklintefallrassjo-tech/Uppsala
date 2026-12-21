<template>
    <div class="chat-page">
        <router-link to="/" class="btn-back-home">
            ← {{t.Tillbaka}}
        </router-link>

        <img
           @click="toggleLanguage"
            :src="language === 'sv' ? '/img/uk_flag.webp' : '/img/sweden_flag.webp'"
            :alt="t.flagAlt"
            style="cursor: pointer; height: 63px; width: 90px; padding: 10px"
            class="language_flag"
        />
        
        <div v-if="!isLoggedIn" class="chat-card login-box">
            <h1> {{t.livechatt}} </h1>
            <p class="subtitle">
                {{t.chat_subtitle}}
            </p>

            <div class="form-group">
                <label>{{t.ditt_namn}}:</label>
                <input 
                    v-model="name" 
                    type="text" 
                    :placeholder="t.skriv_namn"
                    @keyup.enter="joinChat"
                />
            </div>

            <div class="form-group">
                <label>{{t.valj_chattrum}}</label>
                <select v-model="room">
                    <option value="Lärare">{{t.chatta_larare}}</option>
                    <option value="Studerande">{{t.chatta_studenter}}</option>
                </select>
            </div>

            <button class="btn-primary" @click="joinChat" :disabled="!name.trim()">
                {{t.ga_in_chatt}} →
            </button>
        </div>

        <div v-else class="chat-card chat-box">
            <div class="chat-header">
                <div>
                    <h2>{{t.rum}} {{ roomLabel }} </h2>
                    <span class="user-info">
                        {{t.inloggad_som}} <strong> {{ name }}</strong> ({{ t.blivande_student }})
                    </span>
                </div>
                <button class="btn-secondary" @click="isLoggedIn = false">
                    {{t.byt_rum}}
                </button>
            </div>
        
            <div class="messages-list" ref="messagesBox">
                <p v-if="messages.length === 0" class="empty-msg">
                    {{t.inga_meddelanden}}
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
                            <strong>{{ msg.name }}</strong>
                            <span class="role-badge"> {{ msg.role }}</span>
                            <span class="msg-time"> {{ msg.time }}</span>
                        </div>
                        <p class="msg-text"> {{ msg.text }}</p>
                    </template>
                </div>
            </div>

            <form class="chat-input-bar" @submit.prevent="sendMessage">
                <input 
                    v-model="newMessage" 
                    type="text" 
                    :placeholder= "t.skriv_meddelande"
                />
                <button type="submit" class="btn-primary" :disabled="!newMessage.trim()">
                    {{t.skicka}}
                </button>
            </form>
        </div>
    </div>
</template>

<script>
import io from 'socket.io-client';
import translations from '@/data/translations.json';
const socket = io('localhost:3000'); 

export default {
    name: 'ChatView',
    data() {
        return{
            language: 'sv',
            isLoggedIn: false,
            name: '',
            role: 'Blivande student',
            room: 'Lärare',
            messages: [],
            newMessage: ''
        }
    },
    computed: {
        t(){
            return translations[this.language] || {}
        },
        roomLabel(){
            const labels = {
                Lärare: this.t.chatta_larare,
                Studerande: this.t.chatta_studenter
            }
        return labels[this.room] || this.room
        }
    },
    created(){
        socket.on('chatHistory', (history) => {
            this.messages = history;
            this.scrollToBottom()
        })
        socket.on('newChatMessage', (msg) => {
            this.messages.push(msg);
            this.scrollToBottom()
        })
    },
    methods:{
        toggleLanguage(){
            this.language = this.language === 'sv' ? 'en' : 'sv'
        },
        joinChat(){
            if (!this.name.trim()) return;
            this.messages = [];
            this.isLoggedIn = true;

            socket.emit('joinChat',{
                room: this.room,
                name: this.name.trim(),
                role: this.role
            })
        },
        sendMessage(){
            if (!this.newMessage.trim()) return

            socket.emit('sendChatMessage',{
                room: this.room,
                name: this.name.trim(),
                role: this.role,
                text: this.newMessage.trim()
            })
            this.newMessage = '';
        },
        scrollToBottom(){
            this.$nextTick(() => {
                const box = this.$refs.messagesBox
                if (box){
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
  padding: 24px;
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

.chat-card {
  width: 100%;
  background-color: #394C45;
  border: 1.5px solid #4E6558;
  border-radius: 16px;
  padding: 28px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-box {
  max-width: 460px;
  text-align: left;
}

.login-box h1,
.chat-header h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  margin: 0;
}

.subtitle {
  margin: 0;
  color: #DCE5D8;
  font-size: 0.95rem;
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
  padding: 10px 14px;
  border-radius: 10px;
  border: 1.5px solid #76886B;
  background-color: #1F3A33;
  color: #F7F3EB;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
}

.chat-box {
  max-width: 720px;
  height: 75vh;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #4E6558;
  padding-bottom: 12px;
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
  gap: 10px;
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
  padding: 10px 14px;
  border-radius: 12px;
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
  margin-bottom: 4px;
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
}

.btn-primary {
  padding: 12px 22px;
  border-radius: 10px;
  border: none;
  background-color: #9AB099;
  color: #1F3A33;
  font-family: 'DM Sans', sans-serif;
  font-weight: 700;
  cursor: pointer;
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
}

.language_flag {
  position: fixed;
  bottom: 24px;
  left: 30px;
  z-index: 110;
  width: 52px;
  height: 36px;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.language_flag:hover {
  transform: scale(1.05);
}
</style>
