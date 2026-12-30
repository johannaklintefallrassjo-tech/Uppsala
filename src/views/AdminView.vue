<template>
  <div class="admin-page">
    <router-link to="/" class="btn-back-home">← {{t.Tillbaka}}</router-link>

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

    <div v-if="!isLoggedIn" class="admin-card login-card">
      <h1>{{t.admin}}</h1>
      <p class="subtitle">{{t.inlog}}</p>

      <form @submit.prevent="login" class="login-form">
        <label for="admin-password">{{t.lösenord}}</label>
        <input
          id="admin-password"
          v-model="password"
          type="password"
          :placeholder="t.lösenord"
          autocomplete="current-password"
        />

        <p v-if="error" class="error-text">{{ error }}</p>

        <button type="submit" class="btn-primary">{{t.Loggain}}</button>
      </form>
    </div>

    <!-- Läge 2: Väl inloggad -->
    <div v-else class="admin-panel">
      <div class="panel-header">
        <div>
          <h1>{{t.Adminpanel}}</h1>
          <p class="subtitle">{{t.redigera}}</p>
        </div>
        <button @click="logout" class="btn-secondary">{{t.Loggaut}}</button>
      </div>

      <!-- Flikar -->
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="admin-card">
        <div v-if="activeTab === 'programs'">
          <h2>{{ t.Program }}</h2>
          <p>{{ t.add }}</p>

          <div v-if="selectedCode" class="login-form">
  <h3>{{t.ändra}} {{ selectedCode }}</h3>

  <label>{{t.svenskt_namn}}</label>
  <input v-model="editSv" type="text" />

  <label>{{t.engelskt_namn}}</label>
  <input v-model="editEn" type="text" />

  <p v-if="saveStatus">{{ saveStatus }}</p>

  <button type="button" class="btn-primary" @click="saveProgram">{{t.spara}}</button>
  <button type="button" class="btn-secondary" @click="selectedCode = ''">{{t.stäng}}</button>
</div>


          <div class="tables-container">
            <div class="table-column">
              <table>
                <tr>
                  <th v-on:click="showIngenjor = !showIngenjor" class="clickable-header">
                    {{ t.ingenjörsprogram }} {{ showIngenjor ? '▲' : '▼' }}
                  </th>
                </tr>
                <tbody v-if="showIngenjor">
                  <tr v-for="program in ingenjorsprogram" :key="program.path">
<td>
  <a href="#" @click.prevent="openProgram(program)">
    {{ getProgramName(program) }}
  </a>
</td>

                  </tr>
                </tbody>
              </table>
            </div>

            <div class="table-column">
              <table>
                <tr>
                  <th v-on:click="showKandidat = !showKandidat" class="clickable-header">
                    {{ t.Kandidatprogram }} {{ showKandidat ? '▲' : '▼' }}
                  </th>
                </tr>
                <tbody v-if="showKandidat">
                  <tr v-for="program in kandidatprogram" :key="program.path">
<td>
  <a href="#" @click.prevent="openProgram(program)">
    {{ getProgramName(program) }}
  </a>
</td>

                  </tr>
                </tbody>
              </table>
            </div>

            <div class="table-column">
              <table>
                <tr>
                  <th v-on:click="showMaster = !showMaster" class="clickable-header">
                    {{ t.Masterprogram }} {{ showMaster ? '▲' : '▼' }}
                  </th>
                </tr>
                <tbody v-if="showMaster">
                  <tr v-for="program in masterprogram" :key="program.path">
<td>
  <a href="#" @click.prevent="openProgram(program)">
    {{ getProgramName(program) }}
  </a>
</td>

                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'programkompass'">
          <h2>{{ t.valkompass }}</h2>
          <p>{{ t.program_valkompass }}</p>
          <div>


  <div class="tabs">
    <button
      type="button"
      :class="['tab-btn', { active: valkompassView === 'questions' }]"
      @click="valkompassView = 'questions'"
    >
      {{t.frågor}}
    </button>
    <button
  type="button"
  :class="['tab-btn', { active: valkompassView === 'weights' }]"
  @click="valkompassView = 'weights'; socket.emit('getKompassPrograms', language)"
>
  {{t.programvikter}}
</button>

  </div>

          <div v-if="valkompassView === 'questions'">
            <div v-if="editQuestion" class="login-form">
              <h3>{{t.ändra_fråga}} {{ editQuestion.id +1}}</h3>

              <label>{{t.fråga_svenska}}</label>
              <input v-model="editQuestion.question" type="text" />

              <label>{{t.fråga_engelska}}</label>
              <input v-model="editQuestion.question_en" type="text" />

              <template v-if="editQuestion.customOptions && editQuestion.customOptions.length">
                <h4>{{t.svarsalternativ}}</h4>
                <template v-for="(opt, i) in editQuestion.customOptions" :key="opt.value || i">
                  <label>{{t.alternativ}} {{ i + 1 }} {{ t.svenska }}</label>
                  <input v-model="opt.label" type="text" />

                  <label>{{t.alternativ}} {{ i + 1 }} {{ t.engelska }}</label>
                  <input v-model="opt.label_en" type="text" />
                </template>
              </template>

              <p v-if="saveStatus">{{ saveStatus }}</p>

              <button type="button" class="btn-primary" @click="saveQuestion">{{t.spara}}</button>
              <button type="button" class="btn-secondary" @click="editQuestion = null">{{ t.stäng }}</button>
            </div>

            <div class="tables-container">
              <div class="table-column">
                <table>
                  <tr>
                    <th>{{t.frågor}}</th>
                  </tr>
                  <tbody>
                    <tr v-for="q in questionsList" :key="q.id">
                      <td>
                        <a href="#" @click.prevent="openQuestion(q)">
                          {{ language === 'en' ? (q.question_en || q.question) : q.question }}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div v-else>
            <div v-if="editWeight" class="login-form">
              <h3>{{t.vikter}}: {{ editWeight.name }}</h3>

              <template v-for="(value, category) in editWeight.weights" :key="category">
                <label>{{ category }}</label>
                <input v-model.number="editWeight.weights[category]" type="number" step="any" />
              </template>

              <p v-if="saveStatus">{{ saveStatus }}</p>

              <button type="button" class="btn-primary" @click="saveWeight">Spara</button>
              <button type="button" class="btn-secondary" @click="editWeight = null">Stäng</button>
            </div>

            <div class="tables-container">
              <div class="table-column">
                <table>
                  <tr>
                    <th>{{t.programvikter}}</th>
                  </tr>
                  <tbody>
                    <tr v-for="item in weightsList" :key="item.id">
                      <td>
                        <a href="#" @click.prevent="openWeight(item)">
                          {{ item.name }}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>


</div>

        </div>

        <div v-else-if="activeTab === 'translations'">
  <h2>{{ t.översättning }}</h2>
  <p>{{ t.transl }}</p>

  <button type="button" class="btn-primary" @click="openNewTranslation">
    + {{ language === 'en' ? 'New translation' : 'Ny översättning' }}
  </button>

  <div v-if="editTransKey || isNewTranslation" class="login-form">
    <h3>
      {{ isNewTranslation ? (language === 'en' ? 'New translation' : 'Ny översättning') : `${t.ändra} ${editTransKey}` }}
    </h3>

    <label v-if="isNewTranslation">{{ language === 'en' ? 'Key (e.g. my_button)' : 'Nyckel (t.ex. min_knapp)' }}</label>
    <input v-if="isNewTranslation" v-model="editTransKey" type="text" placeholder="t.ex. welcome_text" />

    <label>{{ t.svenskt_namn }}</label>
    <input v-model="editTransSv" type="text" />

    <label>{{ t.engelskt_namn }}</label>
    <input v-model="editTransEn" type="text" />

    <p v-if="saveStatus">{{ saveStatus }}</p>

    <button type="button" class="btn-primary" @click="saveTranslation">{{ t.spara }}</button>
    <button type="button" class="btn-secondary" @click="editTransKey = ''; isNewTranslation = false">
      {{ t.stäng }}
    </button>
  </div>

  <div class="tables-container">
    <div class="table-column">
      <table>
        <tr>
          <th>{{ language === 'en' ? 'Keys' : 'Nycklar' }}</th>
        </tr>
        <tbody>
          <tr v-for="key in translationKeys" :key="key">
            <td>
              <a href="#" @click.prevent="openTranslation(key)">
                <strong>{{ key }}</strong> — {{ language === 'en' ? translationsData.en[key] : translationsData.sv[key] }}
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

        <div v-else-if="activeTab === 'chatt'">
          <h2>{{ t.chatt }}</h2>
          <p>{{ t.chat_descr }}.</p>

          <div class="admin-chat-profile">
            <input v-model="adminName" type="text" placeholder="Ditt namn..."/>
            <select v-model="adminRole">
              <option value="Lärare">{{t.chat_teachers_title}}</option>
              <option value="Studerande">{{t.studerande}}</option>
            </select>
          </div>
          <div class="admin-chat-layout">
            <div class="chat-list">
              <h3> {{t.akt_chats}} ({{ activeChats.length }})</h3>
              <p v-if="activeChats.length === 0" class="chat-empty">
                {{t.inga_studenter}}
              </p>
              <button
                v-for="chat in activeChats"
                :key="chat.room"
                type="button"
                :class="['chat-list-item', { active: selectedChat && selectedChat.room === chat.room }]"
                @click="openStudentChat(chat)"
                >
                <strong>{{ chat.studentName }}</strong>
                <span>{{ chat.category }}</span>
              </button>
            </div>

            <div class="admin-chat-window">
              <div v-if="!selectedChat" class="chat-empty">
                {{t.välj_student}}
              </div>
              <template v-else>
                <div class="admin-chat-header">
                  <strong> {{ selectedChat.studentName }}</strong>
                  <span> ({{ selectedChat.category }})</span>
                </div>

                <div class="admin-messages">
                  <div
                  v-for="msg in chatMessages"
                  :key="msg.id"
                  :class="['admin-msg',
                  {
                    'system': msg.system,
                    'own': !msg.system && msg.role === adminRole && msg.name === adminName
                  }]"
                  >
                  <em v-if="msg.system">{{ msg.name }} ({{ msg.role }}) anslöt till chatten.</em>
                    <template v-else>
                      <div class="admin-msg-meta">
                        <strong>{{ msg.name }}</strong> ({{ msg.role }}) • {{ msg.time }}
                      </div>
                      <p>{{ msg.text }}</p>
                    </template>
                  </div>
                </div>

                <form class="admin-chat-input" @submit.prevent="sendAdminMessage">
                  <input
                    v-model="adminMessage"
                    type="text"
                    placeholder="Skriv ett svar..."
                  />
                  <button type="submit" class="btn-primary" :disabled="!adminMessage.trim()">
                    {{t.skicka}}
                  </button>
                </form>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed } from 'vue'
import translations from '@/data/translations.json'
import programNamesSv from '../../server/data/program_names_sv.json'
import programNamesEn from '../../server/data/program_names_en.json'
import io from 'socket.io-client'
import questionsJson from '@/data/questions.json'


const socket = io('http://localhost:3000')


const getProgramName = (program) => {
 const code = program.path.split('/').pop()
const names = language.value === 'en' ? namesEn.value : namesSv.value
const entry = names[code]

  if (Array.isArray(entry)) {
    return entry[0] || program.name
  }

  return entry || program.name
}


const language = ref(localStorage.getItem('language') || 'sv')
const t = computed(() => translations[language.value] || {})

const toggleLanguage = () => {
  language.value = language.value === 'sv' ? 'en' : 'sv'
  localStorage.setItem('language', language.value)
  socket.emit('getKompassPrograms', language.value)
}


socket.on('connect', () => {
  socket.emit('getKompassPrograms', language.value)
})

socket.emit('getKompassPrograms', language.value)


const isLoggedIn = ref(false)
const password = ref('')
const error = ref('')
const activeTab = ref('programs')

const showIngenjor = ref(false)
const showKandidat = ref(false)
const showMaster = ref(false)

const ingenjorsprogram = [
  { name: "Civilingenjörsprogrammet i elektroteknik", path: "/program/TEL2Y" },
  { name: "Civilingenjörsprogrammet i energisystem", path: "/program/TES2Y" },
  { name: "Civilingenjörsprogrammet i industriell ekonomi", path: "/program/TIE2Y" },
  { name: "Civilingenjörsprogrammet i informationsteknologi", path: "/program/TIT2Y" },
  { name: "Civilingenjörsprogrammet i kemiteknik", path: "/program/TKT2Y" },
  { name: "Civilingenjörsprogrammet i miljö- och vattenteknik", path: "/program/TMV2Y" },
  { name: "Civilingenjörsprogrammet i molekylär bioteknik", path: "/program/TMB2Y" },
  { name: "Civilingenjörsprogrammet i system i teknik och samhälle", path: "/program/TST2Y" },
  { name: "Civilingenjörsprogrammet i teknisk fysik", path: "/program/TTF2Y" },
  { name: "Civilingenjörsprogrammet i teknisk fysik med materialvetenskap", path: "/program/TTM2Y" },
  { name: "Civilingenjörsprogrammet i teknisk matematik", path: "/program/teknisk-matematik" },
  { name: "Högskoleingenjörsprogrammet i byggteknik", path: "/program/TBY1Y" },
  { name: "Högskoleingenjörsprogrammet i elektroteknik", path: "/program/TEL1Y" },
  { name: "Högskoleingenjörsprogrammet i maskinteknik", path: "/program/TMA1Y" },
  { name: "Högskoleingenjörsprogrammet i medicinsk teknik", path: "/program/TME1Y" },
  { name: "Landskapsingenjörsprogrammet – Uppsala", path: "/program/landskapsingenjor" }
]

const kandidatprogram = [
  { name: "Kandidatprogram i biologi/molekylärbiologi", path: "/program/TBM1K" },
  { name: "Kandidatprogram i datavetenskap", path: "/program/TDV1K" },
  { name: "Kandidatprogram i energiomställning", path: "/program/TEO1K" },
  { name: "Kandidatprogram i fysik", path: "/program/TFY1K" },
  { name: "Kandidatprogram i geovetenskap", path: "/program/TGE1K" },
  { name: "Kandidatprogram i kemi", path: "/program/TKE1K" },
  { name: "Kandidatprogram i ledarskap", path: "/program/TKV1K" },
  { name: "Kandidatprogram i matematik", path: "/program/TMA1K" }
]

const masterprogram = [
  { name: "Masterprogram i analytisk kemi", path: "/program/TAK2M" },
  { name: "Masterprogram i batteriteknik och energilagring", path: "/program/TBT2M" },
  { name: "Masterprogram i bildanalys och maskininlärning", path: "/program/TDA2M_BIMA" },
  { name: "Masterprogram i bioinformatik", path: "/program/TBK2M" },
  { name: "Masterprogram i biologi", path: "/program/TBI2M" },
  { name: "Masterprogram i dataanalys", path: "/program/TDA2M" },
  { name: "Masterprogram i datavetenskap", path: "/program/TDV2M" },
  { name: "Masterprogram i elektriska framdrivningssystem", path: "/program/TEF2M" },
  { name: "Masterprogram i evolutionsbiologi", path: "/program/TEB2M" },
  { name: "Masterprogram i fysik", path: "/program/TFY2M" },
  { name: "Masterprogram i förnybar elgenerering", path: "/program/TFE2M" },
  { name: "Masterprogram i geovetenskap", path: "/program/TGV2M" },
  { name: "Masterprogram i hållbar och innovativ hantering av naturresurser", path: "/program/THH2M" },
  { name: "Masterprogram i hållbar utveckling", path: "/program/THU2M" },
  { name: "Masterprogram i hållbar utveckling av kustområden", path: "/program/master-hallbar-utveckling-av-kustomraden" },
  { name: "Masterprogram i inbyggda system", path: "/program/TIS2M" },
  { name: "Masterprogram i industriell ledning och innovation", path: "/program/TIL2M" },
  { name: "Masterprogram i kemi", path: "/program/TKE2M" },
  { name: "Masterprogram i kvantteknologi", path: "/program/TKT2M" },
  { name: "Masterprogram i matematik", path: "/program/TMA2M" },
  { name: "Masterprogram i materialvetenskap", path: "/program/TMV2M" },
  { name: "Masterprogram i paleobiologi", path: "/program/TPA2M" },
  { name: "Masterprogram i tillämpad beräkningsvetenskap", path: "/program/master-tillampad-berakningsvetenskap" },
  { name: "Magisterprogram i vindkraftsprojektering", path: "/program/TVP2N" }
]

const valkompassView = ref('questions')

// --- Ändra frågor i Valkompass ---
const questionsList = ref(JSON.parse(JSON.stringify(questionsJson)))
const editQuestion = ref(null)

const openQuestion = (q) => {
  editQuestion.value = JSON.parse(JSON.stringify(q))
  saveStatus.value = ''
}

const saveQuestion = () => {
  const updated = JSON.parse(JSON.stringify(editQuestion.value))
  const index = questionsList.value.findIndex(q => q.id === updated.id)
  if (index !== -1) {
    questionsList.value[index] = updated
  }
  socket.emit('saveQuestion', updated)
}

const weightsList = ref([])
const editWeight = ref(null)

socket.on('kompassPrograms', (programs) => {
  console.log('Fick programvikter:', programs)
  weightsList.value = programs
})

socket.on('connect', () => {
  socket.emit('getKompassPrograms', language.value)
})

socket.emit('getKompassPrograms', language.value)

const openWeight = (item) => {
  editWeight.value = JSON.parse(JSON.stringify(item))
  saveStatus.value = ''
}

const saveWeight = () => {
  const updated = JSON.parse(JSON.stringify(editWeight.value))
  const index = weightsList.value.findIndex(w => w.id === updated.id)
  if (index !== -1) {
    weightsList.value[index] = updated
  }
  socket.emit('saveWeight', {
    id: updated.id,
    name: updated.name,
    weights: updated.weights
  })
}


const tabs = computed(() => [
  { id: 'programs', label: t.value.Program || 'Program' },
  { id: 'programkompass', label: t.value.valkompass || 'Programkompass' },
  { id: 'translations', label: t.value.översättning || 'Översättningar' },
  { id: 'chatt', label: t.value.chatt || 'Chatt' }
])

const login = () => {
  // OBS: Tillfällig testkontroll – flytta kollen till backend för riktigt skydd
  if (password.value === 'admin123') {
    isLoggedIn.value = true
    error.value = ''
    password.value = ''
  } else {
    error.value = 'Fel lösenord.'
  }
}

const logout = () => {
  isLoggedIn.value = false
}

const saveStatus = ref('')

socket.on('saved', (message) => {
  saveStatus.value = message
})

const namesSv = ref({ ...programNamesSv })
const namesEn = ref({ ...programNamesEn })

const selectedCode = ref('')
const editSv = ref('')
const editEn = ref('')

const openProgram = (program) => {
  const code = program.path.split('/').pop()
  const sv = namesSv.value[code]
  const en = namesEn.value[code]

  selectedCode.value = code
  editSv.value = Array.isArray(sv) ? (sv[0] || program.name) : (sv || program.name)
  editEn.value = Array.isArray(en) ? (en[0] || program.name) : (en || program.name)
  saveStatus.value = ''
}

const saveProgram = () => {
  const code = selectedCode.value

  namesSv.value[code] = Array.isArray(namesSv.value[code]) ? [editSv.value] : editSv.value
  namesEn.value[code] = Array.isArray(namesEn.value[code]) ? [editEn.value] : editEn.value

  socket.emit('saveProgram', { code, sv: editSv.value, en: editEn.value })
}
const adminName = ref('Admin')
const adminRole = ref('Lärare')
const activeChats = ref([])
const selectedChat = ref(null)
const chatMessages = ref([])
const adminMessage = ref('')

socket.on('activeChatsList', (chats) => {
  console.log('Fick aktiva chattar:',chats)
  activeChats.value = chats
})

socket.emit('getActiveChats')

socket.on('chatHistory', (history) => {
  chatMessages.value = history
})

socket.on('newChatMessage', (msg) => {
  if (selectedChat.value && msg.room === selectedChat.value.room) {
    chatMessages.value.push(msg)
  }
})

socket.emit('getActiveChats')

const openStudentChat = (chat) => {
  selectedChat.value = chat
  chatMessages.value = []
  socket.emit('joinChat',{
    room:chat.room, 
    category: chat.category, 
    name: adminName.value.trim() || 'Admin',
    role: adminRole.value
  })
}
const sendAdminMessage = () => {
  if(!adminMessage.value.trim() || !selectedChat.value) return 
  socket.emit('sendChatMessage', {
    room: selectedChat.value.room, 
    name: adminName.value.trim() || 'Admin',
    role: adminRole.value,
    text: adminMessage.value.trim()
  })
  adminMessage.value=''
  }
  const translationsData = ref({
    sv: { ... (translations.sv || {})},
    en: { ... (translations.en || {})}
  })
  
  const translationKeys = computed(() =>
Object.keys({...translationsData.value.sv, ...translationsData.value.en}).sort())

const editTransKey = ref('')
const editTransSv = ref('')
const editTransEn = ref('')
const isNewTranslation = ref(false)

const openTranslation = (key) => {
  isNewTranslation.value = false
  editTransKey.value = key
  editTransSv.value = translationsData.value.sv[key] || ''
  editTransEn.value = translationsData.value.en[key] || ''
  saveStatus.value = ''
}
const openNewTranslation = () => {
  isNewTranslation.value = true
  editTransKey.value = ''
  editTransSv.value = ''
  editTransEn.value =  ''
  saveStatus.value = ''
}
const saveTranslation = () => {
  const key = editTransKey.value.trim()
  if(!key) return 

  translationsData.value.sv[key] = editTransSv.value
  translationsData.value.en[key] = editTransEn.value

  socket.emit('saveTranslation',{
    key, 
    sv: editTransSv.value,
    en: editTransEn.value
  })
  isNewTranslation.value = false
}
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  background-color: #1F3A33;
  color: #F7F3EB;
  font-family: 'DM Sans', sans-serif;
  padding: 90px 24px 48px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: flex-start;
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
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;
}

.btn-back-home:hover {
  background-color: #4E6558;
  border-color: #9AB099;
}

.admin-card {
  background-color: #394C45;
  border: 1.5px solid #76886B;
  border-radius: 16px;
  padding: 28px;
}

.login-card {
  width: 100%;
  max-width: 400px;
}

.admin-panel {
  width: 100%;
  max-width: 900px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

h1, h2 {
  margin: 0 0 8px 0;
}

.subtitle {
  margin: 0;
  color: #DCE5D8;
  font-size: 0.95rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
}

.login-form input {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1.5px solid #76886B;
  font-size: 0.95rem;
  outline: none;
}

.error-text {
  color: #ffb4b4;
  margin: 0;
  font-size: 0.9rem;
}

.tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tab-btn {
  padding: 10px 18px;
  border-radius: 10px;
  border: 1.5px solid #76886B;
  background-color: #394C45;
  color: #F7F3EB;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background-color: #9AB099;
  color: #1F3A33;
  border-color: #9AB099;
}

.btn-primary {
  padding: 12px 24px;
  background-color: #9AB099;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  color: #1F3A33;
  cursor: pointer;
}

.btn-secondary {
  padding: 10px 18px;
  background-color: #394C45;
  border: 1.5px solid #76886B;
  border-radius: 10px;
  font-weight: 600;
  color: #F7F3EB;
  cursor: pointer;
}

.tables-container {
  display: flex;
  gap: clamp(5px, 1vw,10px);                      /* Luft mellan tabellerna */
  width: 80%;              /* Så de inte blir för utspridda */
  margin: 30px auto;              /* Centrerar hela paketet på sidan */
  text-align: left;
  padding: clamp(10px, 2vw, 30px);
  box-sizing: border-box;
align-items: flex-start;


}

.table-column {
  min-width: 0;
  overflow-wrap: anywhere;
  flex: 1;
  font-family: 'DM Sans', sans-serif;
  text-align: left;        /* Vänsterställer texten snyggt i varje kolumn */
  background-color: #9AB099;  /* Svag bakgrundsfärg så rutan lyfts fram */
  padding: clamp(5px, 0.6vw, 8px)
           clamp(8px, 1vw, 16px);
  border-radius: 10px;
  font-size: clamp(12px, 1.1vw, 16px);
}


.table-column td a {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.table-column td a:hover {
  opacity: 0.75;
}

.admin-chat-profile{
  display: flex;
  gap: 10px;
  margin: 16px 0,
}

.admin-chat-profile input,
.admin-chat-profile select,
.admin-chat-input input {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #76886B;
  background-color: #1F3A33;
  color: #F7F3EB;
  outline: none;
}
.admin-chat-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 16px;
  height: 440px;
}

.chat-list {
  background-color: #1F3A33;
  border: 1px solid #76886B;
  border-radius: 10px;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat-list h3 {
  margin: 0 0 6px;
  font-size: 0.95rem;
}

.chat-list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #4E6558;
  background-color: #394C45;
  color: #F7F3EB;
  cursor: pointer;
  text-align: left;
}

.chat-list-item.active {
  background-color: #9AB099;
  color: #1F3A33;
  border-color: #9AB099;
}

.admin-chat-window {
  background-color: #1F3A33;
  border: 1px solid #76886B;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}

.admin-chat-header {
  border-bottom: 1px solid #4E6558;
  padding-bottom: 8px;
  display: flex;
  gap: 8px;
}

.admin-messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.admin-msg {
  background-color: #394C45;
  border: 1px solid #6E886B;
  padding: 8px 12px;
  border-radius: 8px;
  max-width: 80%;
  align-self: flex-start;
}

.admin-msg.own {
  background-color: #4E6558;
  border-color: #9AB099;
  align-self: flex-end;
}

.admin-msg.system {
  background: transparent;
  border: none;
  align-self: center;
  color: #9AB099;
  font-size: 0.8rem;
}

.admin-msg-meta {
  font-size: 0.75rem;
  color: #DCE5D8;
  margin-bottom: 4px;
}

.admin-msg p {
  margin: 0;
}

.admin-chat-input {
  display: flex;
  gap: 8px;
}

.admin-chat-input input {
  flex: 1;
}

.chat-empty {
  color: #9AB099;
  font-size: 0.9rem;
  margin: auto;
  text-align: center;
}

.lang-switch {
  position: fixed;
  top: 24px;
  left: 150px;
  z-index: 110;
  display: inline-flex;
  align-items: center;
  gap: 8px;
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
  width:80px;
  height: 24px;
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
