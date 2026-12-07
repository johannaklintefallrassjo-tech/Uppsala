<template>
  <div class="jamfor-container">
    <h1>Jämför program</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <!-- Välj program -->
    <div class="selector-box">
      <label for="program-select">Lägg till program att jämföra: </label>
      <select id="program-select" v-model="selectedCode" @change="addProgram">
        <option value="" disabled>Välj ett program...</option>
        <option
          v-for="(names, code) in programNamesSv"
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
          <h2>{{ programNamesSv[code]?.[0] }}</h2>
          <button class="remove-btn" @click="removeProgram(code)">Ta bort ✕</button>
        </div>
        <p><strong>Programkod:</strong> {{ code }}</p>
        <p><strong>Antal kopplade kurser i databasen:</strong> {{ getProgramSummary(code).courseCount }} st</p>

        <h3>Ämnesfördelning (högskolepoäng):</h3>
        <div v-if="getProgramSummary(code).subjects.length > 0" class="subject-list">
          <div
            v-for="item in getProgramSummary(code).subjects"
            :key="item.subject"
            class="subject-row"
          >
            <div class="subject-label">
              <span>{{ item.subject }}</span>
              <strong>{{ item.hp }} hp</strong>
            </div>
            <div class="bar-bg">
              <div
                class="bar-fill"
                :style="{ width: Math.min((item.hp / getProgramSummary(code).maxHp) * 100, 100) + '%' }"
              ></div>
            </div>
          </div>
        </div>
        <p v-else>Inga kurser hittades för denna programkod.</p>
      </div>
    </div>

    <p v-else>Välj minst ett program i listan ovan för att börja jämföra.</p>
  </div>
</template>

<script>
import allCourses from '../../server/data/all_courses.json'
import programNamesSv from '../../server/data/program_names_sv.json'

export default {
  name: 'JamforView',
  data() {
    return {
      programNamesSv,
      allCourses,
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
    },
    getProgramSummary(programCode) {
      const subjectTotals = {}
      let courseCount = 0

      for (const courseId in this.allCourses) {
        const course = this.allCourses[courseId]
        const isInProgram = (course.in_programs || []).some(
          entry => entry.program === programCode
        )

        if (isInProgram) {
          courseCount++
          // Hämta kurspoäng (hanterar olika vanliga fältnamn i JSON-filen)
          const hp = Number(course.credits || course.hp || course.points || 7.5)
          // Hämta huvudområde (t.ex. Matematik, Datavetenskap)
          const fields = course.classifications || course.main_field || ['Övrigt']
          const fieldList = Array.isArray(fields) ? fields : [fields]

          fieldList.forEach(field => {
            const name = field || 'Övrigt'
            subjectTotals[name] = (subjectTotals[name] || 0) + hp
          })
        }
      }

      // Sortera ämnena med flest högskolepoäng överst
      const subjects = Object.entries(subjectTotals)
        .map(([subject, hp]) => ({ subject, hp }))
        .sort((a, b) => b.hp - a.hp)

      const maxHp = subjects.length > 0 ? subjects[0].hp : 1

      return { courseCount, subjects, maxHp }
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
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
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
  font-size: 1.3rem;
}

.remove-btn {
  cursor: pointer;
  white-space: nowrap;
}

.subject-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.subject-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  margin-bottom: 3px;
}

.bar-bg {
  width: 100%;
  height: 12px;
  background-color: #eee;
  border-radius: 6px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background-color: #990000;
}
</style>