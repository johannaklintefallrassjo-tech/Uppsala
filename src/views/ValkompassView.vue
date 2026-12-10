<template> 
  <div :class="['kompass-page', { 'kompass-result-mode': isFinished }]">
    <h1>Valkompass</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <div class="questions-container" v-if="!isFinished">
      <div
        v-for="(question, index) in questions.slice(0, currentIndex + 1)"
        :key="question.id"
        :id="'question-' + index"
        v-show ="! (index === 1 && answers[0]?.value === 'master')"
        :class="{
          'previous-question': index < currentIndex,
          'current-question' : index === currentIndex
        }"
      > 
        <p>Fråga {{ index + 1 }} av {{ questions.length }}</p>
        <h2>{{ question.question }}</h2>

        <div class="options-grid">
          
          <button
            v-for="(option, optIndex) in (question.customOptions || options)"
            :key="option.value"
            @click="selectOption(option.value)"
            :disabled="index !== currentIndex || isFinished"
            :class="[
              'option-card',
              { selected: answers[question.id]?.value === option.value }
            ]"
          >
          <span class="option-number">{{ optIndex + 1 }}</span>
            <span class="option-label">{{ option.label }}</span>
          </button>
        </div> 

        <br />

        <hr class="divider">
        <div class="question-footer">
            <div>
            <button
              v-if="!question.customOptions"
              @click="toggleImportant"
              :disabled="index !== currentIndex || isFinished"
              :class="[
                'btn-important',
                { active: answers[question.id]?.important }
              ]"
        >
          {{  answers[question.id]?.important 
          ? '★ Viktig fråga (vald)'
          : '☆ Markera som viktig fråga' }}
          </button>
        </div>

        <br />

        <div v-if="index === currentIndex && !isFinished" class="nav-buttons">
            <button
              @click="prevQuestion"
              :disabled="currentIndex === 0"
              class="btn-prev"
            >
            ← Föregående
          </button>

          <button 
            @click="nextQuestion"
            :disabled="currentAnswer.value === null"
            class="btn-next"
          >
            {{ currentIndex === questions.length - 1 
            ? 'Klar' 
            : 'Nästa fråga→' }}
          </button>
          </div>
        </div>

        <hr />
      </div>
    </div>

    <div v-if="isFinished" id="results" class="results-layout">
      <!-- Vänster Sida -->
      <div class="results-left">
        <h2>Här är dina topp 5 matchningar</h2>
        <div 
          v-for= "(program, idx) in topFivePrograms" 
          :key="program.id"
          class="result-item"
        >
          <h3>{{ idx + 1 }}. {{ program.name }}</h3>
          <p>Matchning: {{ program.matchPercent }}% </p>
        </div>

        <button 
          class="btn-prev"
          @click="restartKompass">
          Gör om programmkompassen
        </button>
      </div>

      <!-- Höger Sida -->
      <div class="results-right">
        <h2>Om utbildningarna</h2>
        <div class="program-info-scroll">
          <div 
            v-for= "(program, idx) in topFivePrograms" 
            :key="program.id"
            class="program-info-card"
          >
            <span class="program-rank">
              Matchning {{ idx + 1 }}
            </span>
            
            <h3>{{ program.name }}</h3>
            <p class="program-match">
              {{ program.matchPercent }}% matchning
            </p>

            <p>
              {{ getProgramDescription(program) }}
            </p>


          </div>
        </div>
      </div>  
    </div>
  </div>
</template>

<script>
import questions from '../data/questions.json'
import programDescriptions from '../data/programDescriptions.json'
import io from 'socket.io-client'
const socket = io('localhost:3000')

export default {
  name: 'ValkompassView',
  data() {
    return {
      currentIndex: 0, // Håller koll på vilken fråga som visas (0 = första)
      isFinished:false,
      answers: {},     // Sparar användarens svar, t.ex. { 0: 2, 1: -1 }
      options: [
        { label: 'Stämmer inte alls', value: 2 },
        { label: 'Stämmer ganska dåligt', value: 1 },
        { label: 'Varken eller', value: 0 },
        { label: 'Stämmer ganska bra', value: -1 },
        { label: 'Stämmer helt', value: -2 }
      ],
      questions: questions,
      programs: []
    }
  },

    created() {
        socket.emit('getKompassPrograms', 'sv')
        socket.on('kompassPrograms', (serverPrograms) => {
        this.programs = serverPrograms
        })
    },

  mounted() {
    document.getElementById('question-0').scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  },

  computed:{
    currentQuestion(){
      return this.questions[this.currentIndex]
    },
    currentAnswer(){
      return this.answers[this.currentQuestion.id] || { value: null, important: false }
    },
    rankedPrograms(){
        const bachelorAnswer = this.answers[0]?.value // 'master' eller 'undergrad'
        const lengthAnswer = this.answers[1]?.value   // '3yr', '5yr' eller 'any'

        // 1. Filtrera fram master, 3-åriga eller 5-åriga program
      const filteredPrograms = this.programs.filter((program) => {
        const name = program.name.toLowerCase()
        const isMaster = name.includes('master')
        const isCivil = name.includes('civilingenjör')
        const is3Year =
          name.includes('kandidat') || name.includes('högskoleingenjör')

        if (bachelorAnswer === 'master') {
          return isMaster
        }

        if (isMaster) return false
        if (lengthAnswer === '3yr') return is3Year
        if (lengthAnswer === '5yr') return isCivil

        return true
      })

      // 2. Räkna ut matchningsprocent mot databasens ämnesvikter
      return filteredPrograms
        .map((program) => {
          let totalDiff = 0
          let maxPossibleDiff = 0

          this.questions.forEach((question) => {
            if (question.customOptions) return

            const answer = this.answers[question.id]
            if (answer && answer.value !== null && answer.value !== undefined) {
              const multiplier = answer.important ? 2 : 1
              const subjectValues = (question.subjects || []).map((subj) =>
                program.weights[subj] !== undefined ? program.weights[subj] : 2
              )
              const programValue =
                subjectValues.length > 0 ? Math.min(...subjectValues) : 2

              totalDiff += Math.abs(answer.value - programValue) * multiplier
              maxPossibleDiff += 4 * multiplier
            }
          })

          const matchPercent =
            maxPossibleDiff === 0
              ? 0
              : Math.round(((maxPossibleDiff - totalDiff) / maxPossibleDiff) * 100)

              return{
                ...program,
                matchPercent    
              }
            })
        .sort((a, b) => b.matchPercent - a.matchPercent)
    },
    topFivePrograms() {
        return this.rankedPrograms.slice(0, 5)
    }
},
  methods: {
    selectOption(value) {
      const qId = this.currentQuestion.id
      const isImportant = this.answers[qId]?.important || false

      this.answers[qId] = {
        value: value,
        important: isImportant
      }
    },
    toggleImportant() {
      const qId = this.currentQuestion.id
      const current = this.answers[qId] || { value: null, important: false }

      this.answers[qId] = {
        ...current,
        important: !current.important
      }
    },
    nextQuestion() {
      if (this.currentIndex < this.questions.length - 1) {
        if (this.currentIndex == 0 && this.answers[0]?.value == 'master'){
            this.currentIndex = 2
        } else {
          this.currentIndex++
        }
       
      this.$nextTick(() => {
        const nextQuestion = document.getElementById(
          'question-' + this.currentIndex
        )
        nextQuestion.scrollIntoView({ 
          behavior: 'smooth',
          block: 'center'
        })
      })
      
    } else {
        this.isFinished = true

        /*this.$nextTick(() => {
          document.getElementById('results').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'})
        })*/
      }
    },
    prevQuestion() {
      if (this.currentIndex > 0) {
        if (this.currentIndex == 2 && this.answers[0]?.value == 'master'){
            this.currentIndex = 0
        } else {
        this.currentIndex--
        }

        this.$nextTick(() => {
          const prevQuestion = document.getElementById(
            'question-' + this.currentIndex
          )
          prevQuestion.scrollIntoView({ 
            behavior: 'smooth',
            block: 'center'})
        })
      }
    },

    getProgramDescription(program) {
      const programName = program.name.toLowerCase().trim()
      return programDescriptions[programName] || "To be announced soon."
    },

    restartKompass() {
      this.currentIndex = 0
      this.isFinished = false
      this.answers = {}

      this.$nextTick(() => {
        document.getElementById('question-0').scrollIntoView({ 
          behavior: 'smooth',
          block: 'center'})
      })
    }
  }
}
</script>

<style scoped>

@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&display=swap');

.questions-container {
  padding-top: 30vh;
  padding-bottom: 30vh;
  text-align: center;
}

.current-question {
  min-height: 50vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 1.2rem;
  opacity: 1;
}

.previous-question {
  min-height: 30vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 0.9rem;
  opacity: 0.4;
}

.current-question h2 {
  font-size: 1.8rem;
}

.previous-question h2 {
  font-size: 1.2rem;
}

.current-question hr,
.previous-question hr {
  width: 100%;
}
.options-grid {
  display: flex;
  justify-content: center;
  gap: 16px;
  width: 100%;
  max-width: 900px;
  margin-top: 24px;
}

/* Själva svarsrutan */
.option-card {
  flex: 1;
  min-height: 130px;
  padding: 20px 12px;
  background-color: #ffffff;
  border: 2px solid #e5e5e5;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-card:hover:not(:disabled) {
  border-color: #bbb;
  transform: translateY(-2px);
}

/* Vald ruta (röd/rosa stil som på bilden) */
.option-card.selected {
  background-color: #f5dada;
  border-color: #ae0f0f;
}

/* Cirkeln med siffran 1-5 */
.option-number {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #f4f2ef;
  border: 1px solid #d6d3ce;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  color: #222;
  transition: all 0.2s ease;
}

.option-card.selected .option-number {
  border: 2px solid #990000;
  color: #990000;
  background-color: #ffffff;
}

/* Texten under siffran */
.option-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

/* Tunn avdelningslinje */
.divider {
  width: 100%;
  max-width: 900px;
  border: none;
  border-top: 1px solid #e6e4e0;
  margin: 28px 0 20px 0;
}

/* Nedre knappraden */
.question-footer {
  width: 100%;
  max-width: 900px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-buttons {
  display: flex;
  gap: 12px;
}

/* Markera som viktig fråga-knapp */
.btn-important {
  padding: 12px 20px;
  background-color: #ffffff;
  border: 1.5px solid #dcdad5;
  border-radius: 999px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #444;
  cursor: pointer;
}

.btn-important.active {
  border-color: #990000;
  color: #990000;
  background-color: #fdf6f6;
}

/* Föregående-knapp */
.btn-prev {
  padding: 12px 22px;
  background-color: #ffffff;
  border: 1.5px solid #dcdad5;
  border-radius: 999px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #222;
  cursor: pointer;
}

.btn-prev:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Nästa-knapp (mörk pillerknapp) */
.btn-next {
  padding: 12px 26px;
  background-color: #1c1a17;
  border: none;
  border-radius: 999px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
}

.btn-next:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
/* Resultatsidan */
.kompass-result-mode {
  position: fixed;
  inset: 0;
  z-index: 100;

  background-color: #1b2136;
  padding: 24px 40px;
  box-sizing: border-box;

  display: flex;
  flex-direction: column;

  overflow: hidden;

}

.kompass-result-mode > h1 {
  margin: 0 0 12px 0;
}

.kompass-result-mode > hr {
  width: 100%;
}

/*Gjorde denna för att förhindra att själva webbsidan scrollas */
:global(html:has(.kompass-result-mode)),
:global(body:has(.kompass-result-mode)) {
  overflow: hidden;
}

.results-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 30px;

  flex: 1;
  min-height: 0;
  overflow: hidden;

  padding: 20px;
}

/* Här har vi vänstersidan*/
.results-left {
  padding: 10px 20px;

  overflow: hidden;
  min-height: 0;
}

.result-item {
  margin-bottom: clamp(5px, 1.5vh, 20px);
}

.result-item h3 {
  font-size: 1.15rem;
  margin-bottom: 5px;
}

.result-item p {
  margin-top: 0;
  color: #F3F3F3;
}

.results-left .btn-prev {
  margin-top: 10px;
}

/* Här har vi högersidan */
.results-right {
  background-color: #282D43;
  border: 1.5px solid #4B536D;
  border-radius: 20px;

  padding: 20px;

  display: flex;
  flex-direction: column;

  min-height: 0;
  overflow: hidden;
}

.results-right > h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

/* Enbart den scrollbara delen */
.program-info-scroll {
  overflow-y: scroll;
  overflow-x: hidden;
  flex: 1;
  min-height: 0;

  padding-right: 15px;
  scrollbar-gutter: stable;
  overscroll-behavior: contain;
}

/* Enskilda programinfo-boxar */
.program-info-card {
  background-color: #343B54;
  border: 1.5px solid #4B536D;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 18px;

  min-height: 22vh;
  box-sizing: border-box;
}

.program-info-card h3 {
  font-size: 1.3rem;
  margin-top: 12px;
  margin-bottom: 8px;
}

.program-info-card p {
  line-height: 1.7;
  color: #444;
}

.program-rank {
  display: inline-block;
  background-color: rgba(197, 185, 234, 0.08);
  color: #C5B9EA;
  border: 1px solid #C5B9EA;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 0.85rem;
  font-weight: 600;
}

.program-info-card .program-match {
  color: #990000;
  font-weight: 600;
}

/*Alla scrollreglagets element nedan*/

/*bredd på själva scrollreglaget*/
.program-info-scroll::-webkit-scrollbar {
  width: 12px;
}

/* backgrunf bakom scrollreglage */
.program-info-scroll::-webkit-scrollbar-track {
  background: #282D43;
  border-radius: 10px;
}

/* självaste scrollreglaget */

.program-info-scroll::-webkit-scrollbar-thumb {
  background: #8C91AE;
  border-radius: 10px;
  border: 2px solid #e5e5e5;
}

/* Då muskpekare befinner sig över scrollreglaget */
.program-info-scroll::-webkit-scrollbar-thumb:hover {
  background: #C5B9EA;
}

/* Grundtypsnitt för hela resultatsidan */
.kompass-result-mode {
  font-family: 'DM Sans', sans-serif;
  font-weight: 400;
}

/* Huvudrubriken – Valkompass */
.kompass-result-mode > h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2rem, 3.5vw, 3.5rem);
  font-weight: 400;
  color: #F3F3F3;
}

/* Rubrikerna på vänster och höger sida */
.results-layout h2 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(1.4rem, 2.5vw, 2.5rem);
  font-weight: 400;
}

/* Rubriken på vänster sida */
.results-left h2 {
  color: #F3F3F3;
}

/* Rubriken på höger sida */
.results-right h2 {
  color: #F3F4F4;
}

/* Programnamnen på vänster sida */
.result-item h3 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(1rem, 1.7vw, 1.8rem);
  font-weight: 400;
  color: #F3F3F3;
}

/* Matchningsprocenten på vänster sida */
.result-item p {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(0.7rem, 1vw, 1.1rem);
  font-weight: 600;
  color: #C9D6E5;
}

/* Programnamnen på höger sida */
.program-info-card h3 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(1.2rem, 1.8vw, 2rem);
  font-weight: 400;
  color: #F3F4F4;
}


/* Programbeskrivningarna */
.program-info-card p {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(0.8rem, 1.1vw, 1.2rem);
  font-weight: 400;
  line-height: 1.7;
  color: #c5cbd9;
}

/* Matchningsprocenten på höger sida */
.program-info-card .program-match {
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
  color: #C5B9EA;
}

/* Matchningsbubblorna */
.program-rank {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(0.65rem, 0.9vw, 0.95rem);
  font-weight: 500;
}

div:not(.kompass-result-mode):has(.questions-container) {
  background-color: #ffffff;
  color: #0b0101;
  font-family: 'DM Sans', sans-serif;
  min-height: 100vh;
  padding: 24px 40px;
  box-sizing: border-box;
  text-align: center;
}

/* Rubrik & tillbakalänk högst upp */
div:not(.kompass-result-mode):has(.questions-container) > h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2rem, 3.5vw, 3.5rem);
  font-weight: 400;
  color: #780f0f;
  margin: 0 0 12px 0;
}

div:not(.kompass-result-mode):has(.questions-container) > a {
  color: #710d12;
  text-decoration: none;
  font-size: 0.95rem;
}

div:not(.kompass-result-mode):has(.questions-container) > a:hover {
  text-decoration: underline;
}

div:not(.kompass-result-mode):has(.questions-container) > hr,
.divider,
.current-question hr,
.previous-question hr {
  border: none;
  border-top: 1px solid #4B536D;
}

/* Frågerubriker & "Fråga X av Y" (samma storlek, nytt typsnitt & färg) */
.current-question > p,
.previous-question > p {
  font-family: 'DM Sans', sans-serif;
  color: #710d12;
  font-weight: 600;
}

.current-question h2,
.previous-question h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  color: #710d12;
}

/* Svarskorten (behåller exakt storlek, byter bara färg & typsnitt) */
.option-card {
  background-color: #282D43;
  border-color: #4B536D;
  font-family: 'DM Sans', sans-serif;
}

.option-card:hover:not(:disabled) {
  background-color: #343B54;
  border-color: #8C91AE;
}

.option-card.selected {
  background-color: #343B54;
  border-color: #C5B9EA;
}

.option-number {
  background-color: rgba(197, 185, 234, 0.08);
  border-color: #f9f7f7;
  color: #f4eeef;
}

.option-card.selected .option-number {
  border-color: #C5B9EA;
  color: #F3F3F3;
  background-color: #282D43;
}

.option-label {
  color: #F3F3F3;
  font-weight: 500;
}

/* Knappar (behåller exakt storlek & rundning) */
.btn-important,
.btn-prev {
  background-color: #282D43;
  border-color: #4B536D;
  color: #F3F3F3;
  font-family: 'DM Sans', sans-serif;
}

.btn-important.active {
  border-color: #C5B9EA;
  color: #C5B9EA;
  background-color: rgba(197, 185, 234, 0.12);
}

.btn-next {
  background-color: #ffffff;
  color: #1b2136;
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
}

.btn-next:disabled {
  background-color: #4B536D;
  color: #8C91AE;
}
</style>