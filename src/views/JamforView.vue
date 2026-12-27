<template>

  <div class="jamfor-page">
    <router-link to="/" class="btn-back-home">
      ← {{t.Tillbaka}}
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


    <div class="logo">
      <div class="hero-brand">
        <img src="/img/Uppsala-logo.png" alt="Uppsala universitet" class="hero-logo-img" />
        <span>{{ language === 'sv' ? 'Uppsala universitet' : 'Uppsala University' }}</span>
      </div>
      <h1>{{ t.jamfor }}</h1>
      <p class="hero-subtitle">
    {{ language === 'sv'
      ? 'Jämför utbildningar utifrån behörighet, poäng och kursupplägg.'
      : 'Compare programmes by entry requirements, credits and structure.' }}
  </p>
    </div>


    <div class="jamfor-container">
      <!-- Sökfält + separat Lägg till-knapp -->
      <div class="selector-box">
        <label for="program-search">{{t.sok_och_lagg_till}}</label>
        <p>
        Sök efter ett program nedan och klicka på "Lägg till program" för att jämföra olika program med varandra.
      </p>
        <div class="search-row">
          <div class="search-box">
            <img src="/img/search.webp" alt="Sök" style="width: 20px; height: 20px" />
            <input
              id="program-search"
              type="text"
              v-model="searchQuery"
              @input="onSearchInput"
              @keyup.enter="addProgram"
              :placeholder="t.sok_programnamn"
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
                {{t.ingen_match}} "{{ searchQuery }}"
              </li>
            </ul>
          </div>

          <button
            class="btn-next"
            @click="addProgram"
            :disabled="!selectedCode || comparedCodes.includes(selectedCode)"
          >
            {{t.add_program}}
          </button>
        </div>
      </div>

      <!-- Jämförelsekort sida vid sida -->
      <div v-if="comparedCodes.length > 0" class="compare-grid">
        <div v-for="code in comparedCodes" :key="code" class="program-card">
          <div class="card-header">
<h2>{{ language === 'en' ? programNamesEn[code]?.[0] : programNamesSv[code]?.[0] }}</h2>
 <button class="btn-prev btn-remove" @click="removeProgram(code)">{{t.Ta_bort}} ✕</button>
          </div>
          <p><strong>{{t.Programkod}}</strong> {{ code }}</p>
          <p><strong>{{t.Obligatoriska_kurser}}</strong> {{ getProgramData(code).mandatoryCourseCount }} st</p>

          <h3>{{t.Ämnesfördelning}}</h3>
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
{{ t.subjects?.[item.subject] || item.subject }}
                </span>
                <strong class="subject-percent">{{ item.percent }} %</strong>
              </li>
            </ul>
          </div>
          <p v-else>Inga kurser hittades för denna programkod.</p>

          <!-- Knapp för årskursfördjupning -->
          <div class="more-info-actions">
            <button
              :class="['btn-prev', 'btn-more-info', { active: expandedCodes[code] }]"
              @click="toggleDetails(code)"
            >
              {{ expandedCodes[code] ? t.Dölj + '▲' : t.Mer + '▼' }}
            </button>

            <router-link :to="'/program/' + code" class="btn-next btn-program-link">
            {{t.go_to}} ➜
          </router-link>
          </div>

          <!-- Fördjupning: Stapeldiagram per årskurs -->
          <div v-if="expandedCodes[code]" class="year-breakdown-section">
            <h4>{{t.Fördelning}}:</h4>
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

    </div>



</div>

 

<router-link
  to="/chat"
  class="btn-chat-fab"
  :aria-label="language === 'sv' ? 'Gå till chatten' : 'Go to chat'"
>
  {{ language === 'sv' ? 'Fråga chatten' : 'Ask chat' }} →
</router-link>


</template>

<script>
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNamesSv from '../../server/data/program_names_sv.json'
import programNamesEn from '../../server/data/program_names_en.json'
import translations from '@/data/translations.json'
import programAliases from '@/data/programAliases.json'


const SUBJECT_PALETTE = [
  '#990000', // UU-röd
  '#1f4e78', // Marinblå
  '#2e7d32', // Skogsgrön
  '#6a1b9a', // Lila
  '#00838f', // Petrol / turkos
  '#c2185b', // Cerise
  '#4e342e', // Mörkbrun
  '#3949ab', // Indigo
  '#689f38', // Olivgrön
  '#ef6c00', // Brandorange
  '#00695c', // Mörk teal
  '#ad1457', // Vinröd / magenta
  '#1565c0', // Klarblå
  '#558b2f', // Mossgrön
  '#8e24aa', // Ametist
  '#0097a7', // Cyanblå
  '#d84315', // Terrakotta
  '#283593', // Midnattsblå
  '#37474f', // Skiffergrå
  '#9e9d24', // Senapsgrön
  '#4527a0', // Djuplila
  '#0277bd', // Havsblå
  '#2e4053', // Mörk skiffer
  '#a93226'  // Tegelröd
]

const PROFILE_COLOR = '#e0a800'  // Gyllengul för Profilering
const ELECTIVE_COLOR = '#b0b5bc' // Ljusgrå för Valbart

const PROGRAM_PROFILE_RATIO_OVERRIDES = {
  TST2Y: {
    3: 0.65,
    4: 0.75,
    5: 0.50
  }
}

export default {
  name: 'JamforView',
  data() {
    return {
      language: localStorage.getItem('language') || 'sv',      programNamesSv,
      programNamesEn,
      allStudieplaner,
      searchQuery: '',
      selectedCode: '',
      showDropdown: false,
      comparedCodes: [],
      expandedCodes: {},
      subjectColorMap: {}
    }
  },
    mounted() {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  },
  computed: {
     t() {
      return translations[this.language] || {}
       },
    filteredPrograms() {
      const sokord = this.searchQuery.toLowerCase().trim()
      if (!sokord) return []

      const sourceNames = this.language === 'en' ? this.programNamesEn : this.programNamesSv
      return Object.entries(sourceNames)        
        .map(([code, names]) => ({
        code,
        name: names[0]
      }))
        .filter(item => {
          const nameMatch = item.name.toLowerCase().includes(sokord)
          const codeMatch = item.code.toLowerCase().includes(sokord)
          const aliasMatch = programAliases[item.code]?.some(alias =>
            alias.toLowerCase().includes(sokord)
        )
        return nameMatch || codeMatch || aliasMatch 
      })
    }
  },
  methods: {
    
     toggleLanguage() {
      this.language = this.language === 'sv' ? 'en' : 'sv'
      localStorage.setItem('language', this.language)
    },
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
    getSubjectColor(subjectName) {
      if (subjectName === 'Profilering') return PROFILE_COLOR
      if (subjectName === 'Valbart') return ELECTIVE_COLOR

      // Återanvänd redan tilldelad färg om ämnet redan sett tidigare
      if (this.subjectColorMap[subjectName]) {
        return this.subjectColorMap[subjectName]
      }

      const usedCount = Object.keys(this.subjectColorMap).length
      let color

      if (usedCount < SUBJECT_PALETTE.length) {
        color = SUBJECT_PALETTE[usedCount]
      } else {
        // Fallback med gyllene vinkeln om fler än 24 unika ämnen visas samtidigt
        const hue = Math.round((usedCount * 137.508) % 360)
        color = `hsl(${hue}, 65%, 38%)`
      }

      this.subjectColorMap[subjectName] = color
      return color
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
          color: this.getSubjectColor(subject),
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
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&display=swap');

.jamfor-page {
  --green-1: #1F3A33;
  --green-2: #394C45;
  --green-3: #475849;
  --green-4: #4E6558;
  --green-5: #697058;
  --green-6: #76886B;
  --green-7: #799072;
  --green-8: #6E886B;
  --green-9: #9AB099;

  --text-light: #F7F3EB;
  --text-muted: #DCE5D8;
  --text-dark: #101B16;

  min-height: 100vh;
  font-family: 'DM Sans', sans-serif;
  color: var(--text-dark);

    background-color: var(--green-1);
  color: var(--text-light);
}

/* Diskret tillbaka-knapp – identisk med ValkompassView */
.btn-back-home {
  position: fixed;
  top: 24px;
  left: 30px;
  z-index: 110;

  display: inline-flex;
  align-items: center;

  padding: 8px 16px;
  border: 1px solid var(--green-6);
  border-radius: 10px;

  background-color: var(--green-2);
  color: var(--text-light);

  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;

  transition: all 0.2s ease;
}

.btn-back-home:hover {
  background-color: var(--green-4);
  border-color: var(--green-9);
  text-decoration: none;
}

/* Toppbanner */
.logo {
  background-image:
    linear-gradient(180deg, rgba(20, 40, 35, 0.72) 0%, rgba(31, 58, 51, 0.52) 55%, #1F3A33 100%),    url("/img/chip.webp");
  min-height: 100vh;
  background-size: cover;
  background-position: center;
  padding: 120px 24px 64px;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: flex-start;
   flex-direction: column;
  gap: 14px;
    text-align: left;
      padding: 120px 24px 64px;
}

.hero-brand {
display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(20px, 1.5vw, 23px);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #DCE5D8;
}

.hero-logo-img {
  width: 28px;
  height: auto;
  flex-shrink: 0;
}

.hero-subtitle {
   margin: 20px 0 32px;
  max-width: 44ch;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(15px, 1.3vw, 19px);
  line-height: 1.5;
  color: #9AB099;
}

.logo h1 {
  margin: 0;
  padding: 0;
  max-width: 15ch;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(38px, 5vw, 72px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: 0.01em;
  color: #F7F3EB;
}

.jamfor-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 20px 96px;
}

.selector-box {
  margin: 20px 0;
}

.selector-box > label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-light);
}

.search-row {
  display: flex;
  align-items: stretch;
  gap: 12px;
  max-width: 680px;
}

.search-box {
    background-color: rgba(20, 40, 35, 0.72);
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(4px, 0.6vw, 8px);
  flex: 0 1 300px;
  
  border: 1.5px solid #9AB099;
  border-radius: 10px;
  padding: clamp(5px, 1vw ,10px)
           clamp(8px, 1.3vw, 20px);
}

.search-box:focus-within {
  border-color: var(--green-1);
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  font-size: clamp(12px, 1.2vw, 16px);
  background-color: transparent;
  font-weight: 400;
  font-size: 0.95rem;
  color: var(--text-light);
  
}
.btn-next {
  padding: 12px 26px;
  background-color: var(--green-9);
  border: none;
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;
  color: var(--green-1);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.btn-next:hover:not(:disabled) {
  background-color: var(--green-7);
  color: var(--text-dark);
  transform: translateY(-2px);
}

.btn-next:disabled {
  background-color: var(--green-2);
  color: var(--green-9);
  opacity: 0.55;
  cursor: not-allowed;
}

/* Sekundärknappar (Ta bort & Mer info) – identisk stil med .btn-prev i ValkompassView */
.btn-prev {
  padding: 10px 18px;
  background-color: var(--green-2);
  border: 1.5px solid var(--green-6);
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;
  color: var(--text-light);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-prev:hover:not(:disabled) {
  background-color: var(--green-4);
  border-color: var(--green-9);
}

.btn-remove {
  padding: 7px 14px;
  font-size: 0.8rem;
  white-space: nowrap;
}

.btn-more-info {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-more-info.active {
  background-color: var(--green-9);
  border-color: var(--green-6);
  color: var(--green-1);
}

.clear-search {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 1rem;
    color: var(--text-muted);
}

.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 280px;
  overflow-y: auto;
  background: white;
  border: 1.5px solid var(--green-6);
  border-radius: 10px;
  list-style: none;
  padding: 0;
  margin: 0;
  z-index: 100;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  background: var(--text-light);
  border-color: var(--green-4);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
}

.dropdown li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  color: var(--text-dark);
  cursor: pointer;
  border-bottom: 1px solid #eee;
    background-color: #e7ece6;
  color: #5a6b62;
}

.dropdown li:last-child {
  border-bottom: none;
}

.dropdown li:hover:not(.disabled):not(.no-results) {
  background-color: #eef3ee;
  color: var(--green-1);
}

.dropdown li.disabled {
  color: #888;
  background-color: #f5f5f5;
  cursor: default;
}

.dropdown li.no-results {
  cursor: default;
   color: var(--green-2);
  font-style: italic;
}

.added-tag {
  font-size: 0.85rem;
  color: var(--green-1);
  font-weight: 700;
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 20px;
  margin-top: 24px;
  align-items: start;
}

.program-card {
  border: 1.5px solid var(--green-6);
  border-radius: 16px;
  padding: 22px;
  background-color: var(--text-light); /* #F7F3EB istället för ren vit */
  color: var(--text-dark);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.card-header h2 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(22px, 2.5vw, 38px);
  font-weight: 400;
  color: var(--green-1);
  margin-top: 0;
}

/* Vertikal staplad pelare + teckenförklaring */
.stacked-chart-wrapper {
  display: flex;
  align-items: flex-start;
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
  flex: 0 1 auto;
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
  flex: 0 1 auto;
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
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-program-link {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  text-decoration: none;
  box-sizing: border-box;
  width: 100%;
  padding: 12px 22px;
  font-size: 0.95rem;
}

.year-breakdown-section {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #ccc;
}

.year-breakdown-section h4 {
  margin: 0 0 12px 0;
  color: var(--green-1);
}

.years-chart-row {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  gap: 12px;
  padding: 12px 4px;
  background-color: #f6f8f6;
  border-radius: 10px;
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
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--green-1);
}

.year-legend {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 6px 12px;
}

.empty-hint {
  color: var(--green-9);
  margin-top: 24px;
}

.language_flag {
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


@media screen and (max-width: 700px) {
  .btn-back-home {
    top: 16px;
    left: 16px;
    padding: 7px 12px;
  }

  .lang-switch {
    top: 16px;
    right: 16px;
  }

  .logo {
    min-height: 46vh;
    padding: 96px 18px 44px;
  }

  .search-row {
    flex-direction: column;
    max-width: 100%;
  }

  .search-box {
    flex: 1 1 auto;
    width: 100%;
    box-sizing: border-box;
  }

  .compare-grid {
    grid-template-columns: 1fr;
  }

  .stacked-chart-wrapper {
    gap: 14px;
  }
}

.btn-chat-fab {
  position: fixed;
  right: 24px;
  bottom: 24px;
  padding: 10px 16px;
  border-radius: 9999999px;
  border: 1px solid #9AB099;
  background: #1F3A33;
  color: #F7F3EB;
  text-decoration: none;
   width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
}

</style>