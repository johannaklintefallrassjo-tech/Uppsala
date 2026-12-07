<template>
  <div class="jamfor-container">
    <h1>Jämför program</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <!-- Sökfält med dropdown (inspirerat av StartView.vue) -->
    <div class="selector-box">
      <label for="program-search">Sök och lägg till program att jämföra:</label>
      <div class="search-box">
        <img src="/img/search.webp" alt="Sök" style="width: 20px; height: 20px" />
        <input
          id="program-search"
          type="text"
          v-model="searchQuery"
          placeholder="Sök programnamn eller programkod (t.ex. TST2Y)..."
        />
        <button v-if="searchQuery !== ''" class="clear-search" @click="searchQuery = ''">✕</button>

        <ul v-if="searchQuery.trim() !== ''" class="dropdown">
          <li
            v-for="item in filteredPrograms"
            :key="item.code"
            @click="addProgram(item.code)"
            :class="{ disabled: comparedCodes.includes(item.code) }"
          >
            <span>{{ item.name }} ({{ item.code }})</span>
            <span v-if="comparedCodes.includes(item.code)" class="added-tag">✓ Vald</span>
          </li>
          <li v-if="filteredPrograms.length === 0" class="no-results">
            Inga program matchade "{{ searchQuery }}"
          </li>
        </ul>
      </div>
    </div>

    <!-- Jämförelsekort sida vid sida -->
    <div v-if="comparedCodes.length > 0" class="compare-grid">
      <div v-for="code in comparedCodes" :key="code" class="program-card">
        <div class="card-header">
          <h2>{{ programNamesSv[code]?.[0] }}</h2>
          <button class="remove-btn" @click="removeProgram(code)">Ta bort ✕</button>
        </div>
        <p><strong>Programkod:</strong> {{ code }}</p>
        <p><strong>Antal kopplade kurser:</strong> {{ getProgramSummary(code).courseCount }} st</p>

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

    <p v-else>Sök efter ett program ovan för att börja jämföra.</p>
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
      searchQuery: '',
      comparedCodes: []
    }
  },
  computed: {
    filteredPrograms() {
      const sokord = this.searchQuery.toLowerCase().trim()
      if (!sokord) return []

      return Object.entries(this.programNamesSv)
        .map(([code, names]) => ({
          code,
          name: names[0]
        }))
        .filter(
          item =>
            item.name.toLowerCase().includes(sokord) ||
            item.code.toLowerCase().includes(sokord)
        )
    }
  },
  methods: {
    addProgram(code) {
      if (code && !this.comparedCodes.includes(code)) {
        this.comparedCodes.push(code)
        this.searchQuery = ''
      }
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
          const hp = Number(course.credits || course.hp || course.points || 7.5)
          const fields = course.classifications || course.main_field || ['Övrigt']
          const fieldList = Array.isArray(fields) ? fields : [fields]

          fieldList.forEach(field => {
            const name = field || 'Övrigt'
            subjectTotals[name] = (subjectTotals[name] || 0) + hp
          })
        }
      }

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

.selector-box label {
  display: block;
  font-weight: bold;
  margin-bottom: 8px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 500px;
  border: 2px solid #990000;
  padding: 8px 12px;
  background: white;
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 1rem;
}

.clear-search {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 1rem;
}

.dropdown {
  position: absolute;
  top: 100%;
  left: -2px;
  right: -2px;
  max-height: 280px;
  overflow-y: auto;
  background: white;
  border: 2px solid #990000;
  border-top: none;
  list-style: none;
  padding: 0;
  margin: 0;
  z-index: 100;
}

.dropdown li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  color: black;
  cursor: pointer;
  border-bottom: 1px solid #eee;
}

.dropdown li:hover:not(.disabled):not(.no-results) {
  background-color: #f9ecec;
  color: #990000;
}

.dropdown li.disabled {
  color: #888;
  background-color: #f5f5f5;
  cursor: default;
}

.dropdown li.no-results {
  color: #666;
  cursor: default;
}

.added-tag {
  font-size: 0.85rem;
  color: #990000;
  font-weight: bold;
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