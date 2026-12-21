<template>
  <div class="admin-page">
    <router-link to="/" class="btn-back-home">← Tillbaka</router-link>

    <!-- Läge 1: Inloggning -->
    <div v-if="!isLoggedIn" class="admin-card login-card">
      <h1>Admin</h1>
      <p class="subtitle">Logga in för att hantera innehåll på sidan.</p>

      <form @submit.prevent="login" class="login-form">
        <label for="admin-password">Lösenord</label>
        <input
          id="admin-password"
          v-model="password"
          type="password"
          placeholder="Skriv lösenord..."
          autocomplete="current-password"
        />

        <p v-if="error" class="error-text">{{ error }}</p>

        <button type="submit" class="btn-primary">Logga in</button>
      </form>
    </div>

    <!-- Läge 2: Adminpanel -->
    <div v-else class="admin-panel">
      <div class="panel-header">
        <div>
          <h1>Adminpanel</h1>
          <p class="subtitle">Välj vad du vill redigera.</p>
        </div>
        <button @click="logout" class="btn-secondary">Logga ut</button>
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

      <!-- Innehåll för vald flik -->
      <div class="admin-card">
        <div v-if="activeTab === 'programs'">
          <h2>Program</h2>
          <p>Här kan du lägga formulär för att ändra programnamn, beskrivningar och bilder.</p>
        </div>

        <div v-else-if="activeTab === 'valkompass'">
          <h2>Valkompass</h2>
          <p>Här kan du lägga redigering av frågor och programvikter.</p>
        </div>

        <div v-else-if="activeTab === 'translations'">
          <h2>Översättningar</h2>
          <p>Här kan du uppdatera svenska och engelska texter i translations.json.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const isLoggedIn = ref(false)
const password = ref('')
const error = ref('')
const activeTab = ref('programs')

const tabs = [
  { id: 'programs', label: 'Program' },
  { id: 'valkompass', label: 'Valkompass' },
  { id: 'translations', label: 'Översättningar' }
]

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
</style>
