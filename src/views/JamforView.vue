<template>
  <div class="logo">
    <h1>Jämför program</h1>
  </div>
  <div class="jamfor-container">
    <h1>Jämför program</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <!-- Sökfält + separat Lägg till-knapp -->
    <div class="selector-box">
      <label for="program-search">Sök och lägg till program att jämföra:</label>
      <div class="search-row">
        <div class="search-box">
          <img src="/img/search.webp" alt="Sök" style="width: 20px; height: 20px" />
          <input
            id="program-search"
            type="text"
            v-model="searchQuery"
            @input="onSearchInput"
            @keyup.enter="addProgram"
            placeholder="Sök programnamn eller programkod (t.ex. TST2Y)..."
          />
          <button v-if="searchQuery !== ''" class="clear-search" @click="clearSelection">✕</button>

          <ul v-if="showDropdown && searchQuery.trim() !== ''" class="dropdown">
            <li
              v-for="item in filteredPrograms"
              :key="item.code"
              @click="selectProgram(item)"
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

        <button
          class="add-btn"
          @click="addProgram"
          :disabled="!selectedCode || comparedCodes.includes(selectedCode)"
        >
          Lägg till program
        </button>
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
        <p><strong>Obligatoriska kurser:</strong> {{ getProgramData(code).mandatoryCourseCount }} st</p>

        <h3>Ämnesfördelning (100 % av programmet):</h3>
        <div v-if="getProgramData(code).summaryItems.length > 0" class="stacked-chart-wrapper">
          <!-- En enda vertikal staplad pelare för hela programmet -->
          <div class="vertical-bar">
            <div
              v-for="item in getProgramData(code).summaryItems"
              :key="item.subject"
              class="bar-segment"
              :style="{
                height: item.percent + '%',
                backgroundColor: item.color
              }"
              :title="`${item.subject}: ${item.percent} %`"
            ></div>
          </div>

          <!-- Teckenförklaring bredvid färgerna -->
          <ul class="legend-list">
            <li
              v-for="item in getProgramData(code).summaryItems"
              :key="item.subject"
              class="legend-item"
            >
              <span
                class="color-swatch"
                :style="{ backgroundColor: item.color }"
              ></span>
              <span :class="['subject-name', { 'special-text': item.isSpecial }]">
                {{ item.subject }}
              </span>
              <strong class="subject-percent">{{ item.percent }} %</strong>
            </li>
          </ul>
        </div>
        <p v-else>Inga kurser hittades för denna programkod.</p>

        <!-- Knapp för årskursfördjupning -->
        <div class="more-info-actions">
          <button class="more-info-btn" @click="toggleDetails(code)">
            {{ expandedCodes[code] ? 'Dölj info ▲' : 'Mer info ▼' }}
          </button>
        </div>

        <!-- Fördjupning: Stapeldiagram per årskurs -->
        <div v-if="expandedCodes[code]" class="year-breakdown-section">
          <h4>Fördelning per årskurs:</h4>
          <div class="years-chart-row">
            <div
              v-for="yearData in getProgramData(code).years"
              :key="yearData.year"
              class="year-column"
            >
              <div class="vertical-bar year-bar">
                <div
                  v-for="seg in yearData.items"
                  :key="seg.subject"
                  class="bar-segment"
                  :style="{
                    height: seg.percent + '%',
                    backgroundColor: seg.color
                  }"
                  :title="`Åk ${yearData.year} – ${seg.subject}: ${seg.percent} %`"
                ></div>
              </div>
              <span class="year-label">Åk {{ yearData.year }}</span>
            </div>
          </div>

          <!-- Teckenförklaring för samtliga ämnen i årskurserna -->
          <ul class="legend-list year-legend">
            <li
              v-for="subj in getProgramData(code).allLegendSubjects"
              :key="subj.subject"
              class="legend-item"
            >
              <span
                class="color-swatch"
                :style="{ backgroundColor: subj.color }"
              ></span>
              <span :class="['subject-name', { 'special-text': subj.isSpecial }]">
                {{ subj.subject }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <p v-else>Sök efter ett program ovan och klicka på "Lägg till program" för att börja jämföra.</p>
  </div>
</template>

<script>
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNamesSv from '../../server/data/program_names_sv.json'

const SUBJECT_PALETTE = [
  '#990000', // UU-röd
  '#1f4e78', // Marinblå
  '#2e7d32', // Skogsgrön
  '#6a1b9a', // Lila
  '#00838f', // Petrol / turkos
  '#c2185b', // Cerise
  '#4e342e', // Mörkbrun
  '#5c6bc0', // Indigo
  '#7cb342', // Olivgrön
  '#ef6c00', // Brandorange
  '#00695c', // Mörk teal
  '#8d6e63'  // Varm mullvad
]

const PROFILE_COLOR = '#e0a800'  // Gyllengul för Profilering
const ELECTIVE_COLOR = '#b0b5bc' // Ljusgrå för Valbart

// För program där JSON-datan saknar "profile"-taggar på kurserna kan andelen
// Profilering av det icke-obligatoriska utrymmet per årskurs anges här (0.0 – 1.0)
const PROGRAM_PROFILE_RATIO_OVERRIDES = {
  TST2Y: {
    3: 0.65, // Åk 3: kandidat-/profileringsval + valbara kurser
    4: 0.75, // Åk 4: inriktningsprofilering + valbart
    5: 0.50  // Åk 5: masterprofilering + valbart (exjobb 30 hp är obligatoriskt)
  }
}

export default {
  name: 'JamforView',
  data() {
    return {
      programNamesSv,
      allStudieplaner,
      searchQuery: '',
      selectedCode: '',
      showDropdown: false,
      comparedCodes: [],
      expandedCodes: {}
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
    onSearchInput() {
      this.selectedCode = ''
      this.showDropdown = true
    },
    selectProgram(item) {
      if (this.comparedCodes.includes(item.code)) return
      this.selectedCode = item.code
      this.searchQuery = `${item.name} (${item.code})`
      this.showDropdown = false
    },
    clearSelection() {
      this.searchQuery = ''
      this.selectedCode = ''
      this.showDropdown = false
    },
    addProgram() {
      if (this.selectedCode && !this.comparedCodes.includes(this.selectedCode)) {
        this.comparedCodes.push(this.selectedCode)
        this.clearSelection()
      }
    },
    removeProgram(code) {
      this.comparedCodes = this.comparedCodes.filter(c => c !== code)
      delete this.expandedCodes[code]
    },
    toggleDetails(code) {
      this.expandedCodes[code] = !this.expandedCodes[code]
    },
    getSubjectColor(subjectName, index = 0) {
      if (subjectName === 'Profilering') return PROFILE_COLOR
      if (subjectName === 'Valbart') return ELECTIVE_COLOR

      let hash = 0
      for (let i = 0; i < subjectName.length; i++) {
        hash = subjectName.charCodeAt(i) + ((hash << 5) - hash)
      }
      const paletteIndex = Math.abs(hash) % SUBJECT_PALETTE.length
      return SUBJECT_PALETTE[paletteIndex] || SUBJECT_PALETTE[index % SUBJECT_PALETTE.length]
    },
    normalizeSubject(rawField) {
      if (!rawField) return 'Övrigt'

      let text = typeof rawField === 'object'
        ? (rawField.name || rawField.subject || rawField.title || '')
        : String(rawField)

      text = text
        .replace(/\s*\(.*?\)\s*/g, '')
        .replace(/\b(G1N|G1F|G1E|G2F|G2E|GXX|A1N|A1F|A1E|A2E|AXX)\b/gi, '')
        .replace(/[,:-]\s*(grundnivå|avancerad nivå).*$/i, '')
        .trim()

      return text || 'Övrigt'
    },
    getProgramTotalCredits(programCode) {
      const name = (this.programNamesSv[programCode]?.[0] || '').toLowerCase()
      if (name.includes('civilingenjör')) return 300
      if (name.includes('högskoleingenjör') || name.includes('kandidat') || name.includes('landskapsingenjör')) return 180
      if (name.includes('master')) return 120
      if (name.includes('magister')) return 60
      return null
    },
    getProgramData(programCode) {
      const knownTotal = this.getProgramTotalCredits(programCode)
      const defaultYearCount = knownTotal ? Math.max(Math.round(knownTotal / 60), 1) : 3

      const yearMap = {}
      for (let y = 1; y <= defaultYearCount; y++) {
        yearMap[y] = {
          mandatorySubjects: {},
          mandatoryHp: 0,
          profileCatalogHp: 0,
          electiveCatalogHp: 0
        }
      }

      const totalMandatorySubjects = {}
      let mandatoryCourseCount = 0

      for (const courseId in this.allStudieplaner) {
        const course = this.allStudieplaner[courseId]
        const inPrograms = course.in_programs || []

        const matchingEntries = inPrograms.filter(
          e => e.program === programCode || e.program?.startsWith(`${programCode}_`)
        )
        if (matchingEntries.length === 0) continue

        const baseEntry = matchingEntries.find(e => e.program === programCode) || matchingEntries[0]
        const hp = Number(course.credits || 7.5)
        const isMandatory = Boolean(baseEntry.mandatory)

        const allPeriods = matchingEntries.flatMap(e =>
          Array.isArray(e['semester-period'])
            ? e['semester-period'].map(p => ({ ...p, entryProgram: e.program }))
            : []
        )

        const uniqueSemesters = [
          ...new Set(allPeriods.map(p => Number(p.semester)).filter(s => s > 0))
        ]

        if (isMandatory) {
          mandatoryCourseCount++
          const fields = course.classifications || ['Övrigt']
          const fieldList = Array.isArray(fields) ? fields : [fields]
          const uniqueSubjects = new Set(fieldList.map(f => this.normalizeSubject(f)))
          const splitHp = uniqueSubjects.size > 0 ? hp / uniqueSubjects.size : hp

          uniqueSubjects.forEach(subjectName => {
            totalMandatorySubjects[subjectName] = (totalMandatorySubjects[subjectName] || 0) + splitHp
          })

          if (uniqueSemesters.length > 0) {
            const hpPerSemester = hp / uniqueSemesters.length
            const splitHpPerSem = uniqueSubjects.size > 0 ? hpPerSemester / uniqueSubjects.size : hpPerSemester

            uniqueSemesters.forEach(sem => {
              const year = Math.ceil(sem / 2)
              if (!yearMap[year]) {
                yearMap[year] = { mandatorySubjects: {}, mandatoryHp: 0, profileCatalogHp: 0, electiveCatalogHp: 0 }
              }
              yearMap[year].mandatoryHp += hpPerSemester
              uniqueSubjects.forEach(subjectName => {
                yearMap[year].mandatorySubjects[subjectName] =
                  (yearMap[year].mandatorySubjects[subjectName] || 0) + splitHpPerSem
              })
            })
          }
        } else {
          // Icke-obligatorisk kurs: kolla efter profile, specialization, recommended eller underprogramkod
          const hasProfile = allPeriods.some(
            p =>
              Boolean(p.profile) ||
              Boolean(p.specialization) ||
              Boolean(p.track) ||
              p.courseType === 'recommended' ||
              p.entryProgram?.startsWith(`${programCode}_`)
          )

          if (uniqueSemesters.length > 0) {
            const hpPerSemester = hp / uniqueSemesters.length
            uniqueSemesters.forEach(sem => {
              const year = Math.ceil(sem / 2)
              if (!yearMap[year]) {
                yearMap[year] = { mandatorySubjects: {}, mandatoryHp: 0, profileCatalogHp: 0, electiveCatalogHp: 0 }
              }
              if (hasProfile) {
                yearMap[year].profileCatalogHp += hpPerSemester
              } else {
                yearMap[year].electiveCatalogHp += hpPerSemester
              }
            })
          }
        }
      }

      let totalProfileHp = 0
      let totalElectiveHp = 0
      const legendSubjectSet = new Set(Object.keys(totalMandatorySubjects))
      const overrides = PROGRAM_PROFILE_RATIO_OVERRIDES[programCode] || {}

      const years = Object.keys(yearMap)
        .map(Number)
        .sort((a, b) => a - b)
        .map(year => {
          const data = yearMap[year]
          const roundedMandatory = Math.round(data.mandatoryHp * 10) / 10
          const yearTotal = Math.max(60, roundedMandatory)
          const remainingHp = Math.max(Math.round((yearTotal - roundedMandatory) * 10) / 10, 0)

          let yearProfileHp = 0
          let yearElectiveHp = 0

          if (remainingHp > 0) {
            const catalogSum = data.profileCatalogHp + data.electiveCatalogHp
            if (data.profileCatalogHp > 0 && catalogSum > 0) {
              yearProfileHp = Math.round((remainingHp * (data.profileCatalogHp / catalogSum)) * 10) / 10
              yearElectiveHp = Math.max(Math.round((remainingHp - yearProfileHp) * 10) / 10, 0)
            } else if (overrides[year] !== undefined) {
              yearProfileHp = Math.round((remainingHp * overrides[year]) * 10) / 10
              yearElectiveHp = Math.max(Math.round((remainingHp - yearProfileHp) * 10) / 10, 0)
            } else {
              yearElectiveHp = remainingHp
            }
          }

          totalProfileHp += yearProfileHp
          totalElectiveHp += yearElectiveHp

          const items = Object.entries(data.mandatorySubjects)
            .map(([subject, hp]) => ({
              subject,
              percent: Math.round((hp / yearTotal) * 1000) / 10,
              color: this.getSubjectColor(subject),
              isSpecial: false
            }))
            .sort((a, b) => b.percent - a.percent)

          if (yearProfileHp > 0) {
            items.push({
              subject: 'Profilering',
              percent: Math.round((yearProfileHp / yearTotal) * 1000) / 10,
              color: PROFILE_COLOR,
              isSpecial: true
            })
          }

          if (yearElectiveHp > 0) {
            items.push({
              subject: 'Valbart',
              percent: Math.round((yearElectiveHp / yearTotal) * 1000) / 10,
              color: ELECTIVE_COLOR,
              isSpecial: true
            })
          }

          return { year, items }
        })

      const mandatoryHpSum = Object.values(totalMandatorySubjects).reduce((a, b) => a + b, 0)
      const totalDenominator = knownTotal && knownTotal >= mandatoryHpSum
        ? knownTotal
        : Math.max(mandatoryHpSum + totalProfileHp + totalElectiveHp, 1)

      const summaryItems = Object.entries(totalMandatorySubjects)
        .map(([subject, hp], idx) => ({
          subject,
          percent: Math.round((hp / totalDenominator) * 1000) / 10,
          color: this.getSubjectColor(subject, idx),
          isSpecial: false
        }))
        .sort((a, b) => b.percent - a.percent)

      if (totalProfileHp > 0) {
        legendSubjectSet.add('Profilering')
        summaryItems.push({
          subject: 'Profilering',
          percent: Math.round((totalProfileHp / totalDenominator) * 1000) / 10,
          color: PROFILE_COLOR,
          isSpecial: true
        })
      }

      if (totalElectiveHp > 0) {
        legendSubjectSet.add('Valbart')
        summaryItems.push({
          subject: 'Valbart',
          percent: Math.round((totalElectiveHp / totalDenominator) * 1000) / 10,
          color: ELECTIVE_COLOR,
          isSpecial: true
        })
      }

      const allLegendSubjects = Array.from(legendSubjectSet).map(subject => ({
        subject,
        color: this.getSubjectColor(subject),
        isSpecial: subject === 'Profilering' || subject === 'Valbart'
      }))

      return { mandatoryCourseCount, summaryItems, years, allLegendSubjects }
    }
  }
}
</script>

<style scoped>
.logo {
  background-image:
    linear-gradient(rgba(252, 254, 253, 0.55), rgba(253, 253, 253, 0.55)),
    url("https://ergo.nu/sites/default/files/styles/article_big_image/public/2021-12/hus%2010.jpg?itok=tT9pNXko");
  background-attachment: fixed;
  background-size: cover;
  background-position: center;
  padding: 140px 24px;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  text-transform: uppercase;
  font-family: 'Libre Caslon Display', serif;
  letter-spacing: 0.25em;
  font-size: 2.5rem;
  color: #1F3A33;
}

.logo h1 {
  margin: 0;
  font-size: inherit;
}

.jamfor-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.selector-box {
  margin: 20px 0;
}

.selector-box > label {
  display: block;
  font-weight: bold;
  margin-bottom: 8px;
}

.search-row {
  display: flex;
  align-items: stretch;
  gap: 10px;
  max-width: 660px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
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

.add-btn {
  background-color: #990000;
  color: white;
  border: 2px solid #990000;
  padding: 0 18px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  white-space: nowrap;
}

.add-btn:hover:not(:disabled) {
  background-color: #7a0000;
}

.add-btn:disabled {
  background-color: #ccc;
  border-color: #ccc;
  cursor: not-allowed;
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
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 20px;
  margin-top: 20px;
  align-items: start;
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

/* Vertikal staplad pelare + teckenförklaring */
.stacked-chart-wrapper {
  display: flex;
  align-items: stretch;
  gap: 20px;
  margin-top: 14px;
}

.vertical-bar {
  width: 56px;
  height: 260px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.bar-segment {
  width: 100%;
  transition: height 0.3s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.35);
  box-sizing: border-box;
}

.bar-segment:last-child {
  border-bottom: none;
}

.legend-list {
  list-style: none;
  padding: 0;
  margin: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.color-swatch {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  flex-shrink: 0;
}

.subject-name {
  flex: 1;
}

.subject-percent {
  white-space: nowrap;
}

.special-text {
  font-style: italic;
  color: #444;
}

/* Mer info-knapp och årskursvy */
.more-info-actions {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #eee;
}

.more-info-btn {
  width: 100%;
  background-color: white;
  color: #990000;
  border: 2px solid #990000;
  padding: 8px 14px;
  font-size: 0.95rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.more-info-btn:hover {
  background-color: #990000;
  color: white;
}

.year-breakdown-section {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #ccc;
}

.year-breakdown-section h4 {
  margin: 0 0 12px 0;
  color: #333;
}

.years-chart-row {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  gap: 12px;
  padding: 10px 4px;
  background-color: #fafafa;
  border-radius: 6px;
}

.year-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.year-bar {
  width: 38px;
  height: 180px;
}

.year-label {
  font-weight: bold;
  font-size: 0.85rem;
  color: #333;
}

.year-legend {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 6px 12px;
}
</style>