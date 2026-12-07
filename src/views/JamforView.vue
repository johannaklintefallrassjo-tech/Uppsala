<template>
  <div class="jamfor-container">
    <h1>Jämför program</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <!-- Välj program att lägga till i jämförelsen -->
    <div class="selector-box">
      <label for="program-select">Lägg till program att jämföra: </label>
      <select id="program-select" v-model="selectedCode" @change="addProgram">
        <option value="" disabled>Välj ett program...</option>
        <option
          v-for="(names, code) in programNames"
          :key="code"
          :value="code"
          :disabled="comparedCodes.includes(code)"
        >
          {{ names[0] }} ({{ code }})
        </option>
      </select>
    </div>

    <!-- Jämförelsekort sida vid sida -->
    <div v-if="comparedCodes.length > 0" class="compare-grid">
      <div v-for="code in comparedCodes" :key="code" class="program-card">
        <div class="card-header">
          <h2>{{ programNames[code]?.[0] }}</h2>
          <button @click="removeProgram(code)">Ta bort ✕</button>
        </div>
        <p><strong>Programkod:</strong> {{ code }}</p>

        <!-- Förhandsgranskning av studieplanens nycklar/innehåll -->
        <pre class="debug-data">{{ studieplaner[code] }}</pre>
      </div>
    </div>

    <p v-else>Välj minst ett program i listan ovan för att börja jämföra.</p>
  </div>
</template>

<script>
import allCourses from '../../server/data/all_courses.json'
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNamesSv from '../../server/data/program_names_sv.json'
import programNamesEn from '../../server/data/program_names_en.json'  
import classificationsProfiles from '../../server/data/classifications-profiles_en.json'
import courseNamesSv from '../../server/data/course_names_sv.json'
import courseNamesEn from '../../server/data/course_names_en.json'



export default {
  name: 'JamforView',
  data() {
    return {
      programNamesSv,
      programNamesEn,
      allCourses,
      studieplaner: allStudieplaner,
      classificationsProfiles,
      courseNamesSv,
      courseNamesEn,  
      selectedCode: '',
      comparedCodes: []
    }
  },
  methods: {
    addProgram() {
      if (this.selectedCode && !this.comparedCodes.includes(this.selectedCode)) {
        this.comparedCodes.push(this.selectedCode)
      }
      this.selectedCode = ''
    },
    removeProgram(code) {
      this.comparedCodes = this.comparedCodes.filter(c => c !== code)
    }
  }
}
</script>

<style scoped>
.jamfor-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.selector-box {
  margin: 20px 0;
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.program-card {
  border: 2px solid #990000;
  padding: 20px;
  background-color: white;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.card-header h2 {
  color: #990000;
  margin-top: 0;
}

.debug-data {
  max-height: 250px;
  overflow: auto;
  background: #f5f5f5;
  padding: 10px;
  font-size: 0.8rem;
}
</style>