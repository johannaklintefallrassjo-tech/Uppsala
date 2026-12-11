<template> 
    <div :class="['kompass-page', {'kompass-result-mode' : isFinished }]">

      <router-link to="/" class="btn-back-home">
        ← Tillbaka
      </router-link>

      <!--Header enbart på resultatsidan-->
      <h1 v-if="isFinished">Valkompass Resultat</h1>
      <hr v-if="isFinished" />

      <!--Valkompassens välkomstsida-->
      <div v-if="!hasStarted" class="kompass-intro">
        <!--figurererna-->
        <div class="intro-figures">

          <div class="intro-figure figure-compass">
            <div class="compass-needle"></div>
          </div>

        </div>

        <span class="intro-eyebrow">
          HITTA JUST DITT PROGRAM
        </span>

        <h1>Vad vill du studera?</h1>

        <p class="intro-description">
          Att välja utbildning är inte alltid så enkelt.
          Upptäck vilka utbildningar som passar just dina drömmar.
        </p>

        <div class="intro-info">
          <span>⌛Några minuter</span>
          <span>★ {{ questions.length }} frågor</span>
        </div>

        <button
          class="btn-start"
          @click="startKompass"
        >
          Starta valkompassen ➜
        </button>  

      
        
      </div>

      <div class="questions-container"
        v-if="hasStarted && !isFinished">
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

          <div class="options-grid"
            :class="{'likert-scale': !question.customOptions}"
            >
            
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
      hasStarted: false,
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

    startKompass()
    {
      this.hasStarted = true

      this.$nextTick(() => {
        document.getElementById('question-0').scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
      })
    },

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
  padding-top: 20vh;
  padding-bottom: 20vh;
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
  background-color: #e79e9e;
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
  background-color: #621616;
  border: 1.5px solid #621616;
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
  color: #651212;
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
.kompass-page {
  min-height: 100vh;
  background-color: #1b2136;
  color: #F3F3F3;
  font-family: 'DM Sans', sans-serif;
  padding: 24px 40px;
  box-sizing: border-box;
  text-align: center;
}

.kompass-page > h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2rem, 3.5vw, 3.5rem);
  font-weight: 400;
  color: #F3F3F3;
  margin: 0 0 12px 0;
}

.kompass-page > a {
  color: #C5B9EA;
  text-decoration: none;
  font-size: 0.95rem;
}

.kompass-page > a:hover {
  text-decoration: underline;
}

.kompass-page > hr,
.divider,
.current-question hr,
.previous-question hr {
  border: none;
  border-top: 1px solid #4B536D;
}

/* Frågerubriker & "Fråga X av Y" */
.current-question > p,
.previous-question > p {
  font-family: 'DM Sans', sans-serif;
  color: #C5B9EA;
  font-weight: 600;
}

.current-question h2,
.previous-question h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  color: #F3F4F4;
}

/* Svarskorten */
.option-card {
  background-color: #f5a9a9;
  border-color: #6b0a0a;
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
  border-color: #4B536D;
  color: #C5B9EA;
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

/* Knappar */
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

/* Detta gör så vänstersidans resultat blir mer framgående vad gäller 1:a, 2:a plats...*/

/* =========================================
   RESULTATSIDAN – STORLEK EFTER RANKNING
   ========================================= */

/* 1:a plats – största matchningen */
.results-left .result-item:nth-of-type(1) h3 {
  font-size: clamp(1.8rem, 3vw, 3.2rem);
  color: var(--green-9);
  font-weight: 400;
}

/* 2:a plats */
.results-left .result-item:nth-of-type(2) h3 {
  font-size: clamp(1.5rem, 2.4vw, 2.5rem);
}

/* 3:e plats */
.results-left .result-item:nth-of-type(3) h3 {
  font-size: clamp(1.2rem, 1.9vw, 2rem);
}

/* 4:e och 5:e plats */
.results-left .result-item:nth-of-type(4) h3,
.results-left .result-item:nth-of-type(5) h3 {
  font-size: clamp(1rem, 1.5vw, 1.6rem);
}

/* Matchningsprocent – 1:a plats */
.results-left .result-item:nth-of-type(1) p {
  font-size: clamp(1rem, 1.4vw, 1.5rem);
  font-weight: 700;
}

/* Matchningsprocent – 2:a plats */
.results-left .result-item:nth-of-type(2) p {
  font-size: clamp(0.9rem, 1.2vw, 1.3rem);
}

/* Matchningsprocent – 3:e plats */
.results-left .result-item:nth-of-type(3) p {
  font-size: clamp(0.8rem, 1.1vw, 1.2rem);
}

/* Matchningsprocent – 4:e och 5:e plats */
.results-left .result-item:nth-of-type(4) p,
.results-left .result-item:nth-of-type(5) p {
  font-size: clamp(0.7rem, 0.9vw, 1rem);
}



/* TEst av paletter 
-----------------------------------------------------------------
-----------------------------------------------------------------

/* =========================================
   GEMENSAM GRÖN FÄRGPALETT
   ========================================= */

.kompass-page {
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
}


/* =========================================
   VALKOMPASS – FRÅGESIDAN
   ========================================= */

/* Sidans bakgrund */
.kompass-page:not(.kompass-result-mode) {
  background-color: var(--green-1);
  color: var(--text-light);
}

/* Huvudrubrik */
.kompass-page:not(.kompass-result-mode) > h1 {
  color: var(--text-light);
}

/* Tillbaka till start */
.kompass-page:not(.kompass-result-mode) > a {
  color: var(--green-9);
}

/* Fråga X av Y */
.questions-container .current-question > p,
.questions-container .previous-question > p {
  color: var(--green-9);
}

/* Frågerubriker */
.questions-container h2 {
  color: var(--text-light);
}

/* Avdelningslinjer */
.kompass-page:not(.kompass-result-mode) hr {
  border-color: var(--green-4);
}

/* Vanliga svarskort */
.questions-container .option-card {
  background-color: var(--green-2);
  border-color: var(--green-6);
  color: var(--text-light);
}

/* Hover */
.questions-container .option-card:hover:not(:disabled) {
  background-color: var(--green-4);
  border-color: var(--green-9);
}

/* Valt svar */
.questions-container .option-card.selected,
.questions-container .option-card.selected:hover:not(:disabled) {
  background-color: var(--green-5);
  border-color: var(--green-9);
  outline: 3px solid var(--text-light);
  outline-offset: 4px;
}

/* Numrerade cirklar */
.questions-container .option-number {
  background-color: var(--green-1);
  border-color: var(--green-6);
  color: var(--text-light);
}

/* Numrerad cirkel vid valt svar */
.questions-container .option-card.selected .option-number {
  background-color: var(--text-light);
  border-color: var(--green-9);
  color: var(--green-1);
}

/* Svarstext */
.questions-container .option-label {
  color: var(--text-light);
}

.questions-container .option-card.selected .option-label {
  color: var(--text-light);
}


/* =========================================
   INSTÄMMANDESKALA – FEM GRÖNA NYANSER
   ========================================= */

/* 1 – Stämmer inte alls */
.likert-scale .option-card:nth-child(1) {
  --card-color: var(--green-9);
  --card-text: var(--text-dark);
}

/* 2 – Stämmer ganska dåligt */
.likert-scale .option-card:nth-child(2) {
  --card-color: var(--green-7);
  --card-text: var(--text-dark);
}

/* 3 – Varken eller */
.likert-scale .option-card:nth-child(3) {
  --card-color: var(--green-5);
  --card-text: var(--text-light);
}

/* 4 – Stämmer ganska bra */
.likert-scale .option-card:nth-child(4) {
  --card-color: var(--green-4);
  --card-text: var(--text-light);
}

/* 5 – Stämmer helt */
.likert-scale .option-card:nth-child(5) {
  --card-color: var(--green-2);
  --card-text: var(--text-light);
}

/* Applicera färgskalan */
.questions-container .likert-scale .option-card {
  background-color: var(--card-color);
  border-color: var(--green-6);
}

/* Svarstext */
.questions-container .likert-scale .option-card .option-label {
  color: var(--card-text);
}

/* Numrerade cirklar */
.questions-container .likert-scale .option-number {
  background-color: var(--green-1);
  border-color: var(--green-9);
  color: var(--text-light);
}

/* Hover på instämmandekorten */
.questions-container .likert-scale .option-card:hover:not(:disabled) {
  background-color: var(--card-color);
  border-color: var(--text-light);
}

/* Markerat svar behåller sin gröna nyans */
.questions-container .likert-scale .option-card.selected,
.questions-container .likert-scale .option-card.selected:hover:not(:disabled) {
  background-color: var(--card-color);
  border-color: var(--text-light);
  outline: 3px solid var(--text-light);
  outline-offset: 4px;
}

/* Text i markerat svar */
.questions-container .likert-scale .option-card.selected .option-label {
  color: var(--card-text);
}

/* Siffran i markerat svar */
.questions-container .likert-scale .option-card.selected .option-number {
  background-color: var(--text-light);
  border-color: var(--green-1);
  color: var(--green-1);
}


/* =========================================
   VALKOMPASSENS KNAPPAR
   ========================================= */

/* Föregående och viktig fråga */
.questions-container .btn-important,
.questions-container .btn-prev {
  background-color: var(--green-2);
  border-color: var(--green-6);
  color: var(--text-light);
}

/* Hover */
.questions-container .btn-important:hover:not(:disabled),
.questions-container .btn-prev:hover:not(:disabled) {
  background-color: var(--green-4);
  border-color: var(--green-9);
}

/* Markerad viktig fråga */
.questions-container .btn-important.active {
  background-color: var(--green-9);
  border-color: var(--text-light);
  color: var(--green-1);
}

/* Nästa fråga */
.questions-container .btn-next {
  background-color: var(--green-9);
  color: var(--green-1);
}

/* Hover på nästa fråga */
.questions-container .btn-next:hover:not(:disabled) {
  background-color: var(--green-7);
  color: var(--text-dark);
}

/* Inaktiv nästa-knapp */
.questions-container .btn-next:disabled {
  background-color: var(--green-2);
  color: var(--green-9);
}

/* Tangentbordsmarkering */
.questions-container button:focus-visible {
  outline: 3px solid var(--green-9);
  outline-offset: 4px;
}


/* =========================================
   RESULTATSIDAN
   ========================================= */

/* Hela resultatsidans bakgrund */
.kompass-result-mode {
  background-color: var(--green-1);
  color: var(--text-light);
}

/* Huvudrubriken – Valkompass */
.kompass-result-mode > h1 {
  color: var(--text-light);
}

/* Tillbaka till start */
.kompass-result-mode > a {
  color: var(--green-9);
}

/* Horisontell avdelningslinje */
.kompass-result-mode > hr {
  border-color: var(--green-4);
}


/* =========================================
   RESULTATSIDAN – VÄNSTER SIDA
   ========================================= */

/* Rubrik: Här är dina topp 5 matchningar */
.results-left h2 {
  color: var(--text-light);
}

/* Programnamnen */
.result-item h3 {
  color: var(--text-light);
}

/* Matchningsprocenten */
.result-item p {
  color: var(--green-9);
}

/* Förstaplacerade programmets namn */
.result-item:nth-of-type(1) h3 {
  color: var(--green-9);
}

/* Gör om programkompassen */
.results-left .btn-prev {
  background-color: var(--green-2);
  border-color: var(--green-6);
  color: var(--text-light);
}

.results-left .btn-prev:hover {
  background-color: var(--green-4);
  border-color: var(--green-9);
}


/* =========================================
   RESULTATSIDAN – HÖGER SIDA
   ========================================= */

/* Hela högersidans container */
.results-right {
  background-color: var(--green-2);
  border-color: var(--green-4);
}

/* Rubrik: Om utbildningarna */
.results-right > h2 {
  color: var(--text-light);
}

/* Enskilda programinformationskort */
.program-info-card {
  background-color: var(--green-3);
  border-color: var(--green-8);
}

/* Programnamnen */
.program-info-card h3 {
  color: var(--text-light);
}

/* Programbeskrivningarna */
.program-info-card p {
  color: var(--text-muted);
}

/* Matchningsprocenten */
.program-info-card .program-match {
  color: var(--green-9);
}

/* Bubblorna med matchningsplacering */
.program-rank {
  background-color: var(--green-1);
  border-color: var(--green-9);
  color: var(--green-9);
}


/* =========================================
   RESULTATSIDAN – SCROLLREGLAGE
   ========================================= */

/* Bakom scrollreglaget */
.program-info-scroll::-webkit-scrollbar-track {
  background-color: var(--green-2);
}

/* Själva scrollreglaget */
.program-info-scroll::-webkit-scrollbar-thumb {
  background-color: var(--green-6);
  border-color: var(--green-2);
}

/* Hover på scrollreglaget */
.program-info-scroll::-webkit-scrollbar-thumb:hover {
  background-color: var(--green-9);
}


/* Detta gör så vänstersidans resultat blir mer framgående vad gäller 1:a, 2:a plats...*/

/* =========================================
   RESULTATSIDAN – STORLEK EFTER RANKNING
   ========================================= */


.results-left {
  padding: 8px 20px;
  overflow-y: auto;
}

/* Rubriken ovanför matchningarna */
.results-left h2 {
  font-size: clamp(1.3rem, 2vw, 2rem);
  margin-top: 0;
  margin-bottom: clamp(12px, 2vh, 24px);
}

/* Avstånd mellan utbildningarna */
.results-left .result-item {
  margin-bottom: clamp(8px, 1.6vh, 18px);
}

/* Gemensamt för alla programnamn */
.results-left .result-item h3 {
  margin-top: 0;
  margin-bottom: 4px;
  line-height: 1.1;
  font-weight: 400;
}

/* Gemensamt för matchningsprocenten */
.results-left .result-item p {
  margin: 0;
  font-weight: 500;
  line-height: 1.3;
}

/* 1:a plats */
.results-left .result-item:nth-of-type(1) h3 {
  font-size: clamp(1.4rem, 2.8vw, 2.4rem);
  color: var(--green-10);
  
}

/* 2:a plats */
.results-left .result-item:nth-of-type(2) h3 {
  font-size: clamp(1.2rem, 1.8vw, 1.9rem);
  color: var(--green-10);
}

/* 3:e plats */
.results-left .result-item:nth-of-type(3) h3 {
  font-size: clamp(1.1rem, 1.5vw, 1.6rem);
  color: var(--green-10);
}

/* 4:e och 5:e plats */
.results-left .result-item:nth-of-type(4) h3,
.results-left .result-item:nth-of-type(5) h3 {
  font-size: clamp(0.95rem, 1.3vw, 1.4rem);
  color: var(--green-9);
}

/* Matchningsprocent – 1:a plats */
.results-left .result-item:nth-of-type(1) p {
  font-size: clamp(0.85rem, 1.15vw, 1.2rem);
  font-weight: 700;
}

/* Matchningsprocent – 2:a plats */
.results-left .result-item:nth-of-type(2) p {
  font-size: clamp(0.8rem, 1vw, 1.05rem);
}

/* Matchningsprocent – resterande */
.results-left .result-item:nth-of-type(n+3) p {
  font-size: clamp(0.7rem, 0.85vw, 0.9rem);
}

/* Diskret avdelare under förstaplatsen */
.results-left .result-item:nth-of-type(1) {
  padding-bottom: clamp(8px, 1.5vh, 16px);
  border-bottom: 1px solid var(--green-4);
}

/* Gör om programkompassen */
.results-left .btn-prev {
  margin-top: 8px;
  padding: 10px 18px;
  font-size: clamp(0.7rem, 0.9vw, 0.9rem);
}

/*om vi ska ta bort sidfot på valkompass*/
:global(body:has(.kompass-page) footer) {
  display: none;
}

/* =========================================
   VALKOMPASS – VÄLKOMSTSIDA
   ========================================= */

.kompass-page:has(.kompass-intro) {
  min-height: 100vh;
  background-color: var(--green-1);
  padding: 24px 40px;
  box-sizing: border-box;
}

.kompass-intro {
  min-height: 75vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 30px 20px;
  box-sizing: border-box;
}

/* Liten text ovanför huvudrubriken */
.intro-eyebrow {
  font-family: 'DM Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 4px;
  color: var(--green-9);
  margin-bottom: 12px;
}

/* Huvudrubrik */
.kompass-intro h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(3rem, 6vw, 6rem);
  font-weight: 400;
  line-height: 1;
  color: var(--text-light);
  margin: 0 0 24px;
}

/* Beskrivande text */
.intro-description {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(0.9rem, 1.2vw, 1.15rem);
  line-height: 1.8;
  color: var(--text-muted);
  max-width: 550px;
  margin: 0 0 25px;
}

/* Kort information om valkompassen */
.intro-info {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin-bottom: 35px;
}

.intro-info span {
  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  color: var(--green-9);
}

/* Startknappen */
.btn-start {
  background-color: var(--green-9);
  color: var(--green-1);
  border: 2px solid transparent;
  border-radius: 999px;
  padding: 16px 38px;

  font-family: 'DM Sans', sans-serif;
  font-size: 1.05rem;
  font-weight: 700;

  cursor: pointer;
  transition: all 0.25s ease;
}

/* Hover på startknappen */
.btn-start:hover {
  background-color: var(--text-light);
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.btn-start:active {
  transform: translateY(0);
}

.btn-start:focus-visible {
  outline: 3px solid var(--text-light);
  outline-offset: 4px;
}

/* Liten text under knappen */
.intro-note {
  font-family: 'DM Sans', sans-serif;
  font-size: 0.75rem;
  color: var(--green-9);
  margin-top: 20px;
}


/* =========================================
   DEKORATIVA FIGURER
   ========================================= */

.intro-figures {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  min-height: 180px;
}

.intro-figure {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: clamp(65px, 9vw, 115px);
  aspect-ratio: 1;
  animation: figure-float 4s ease-in-out infinite;
}


/* Kompassfigur i mitten */
.figure-compass {
  background-color: var(--green-9);
  border-radius: 50%;
  border: 5px solid var(--green-4);
  box-sizing: border-box;
  width: clamp(100px, 13vw, 170px);
  --rotation: 8deg;
  animation-delay: 0s;
}

/* Kompassens inre cirkel */
.figure-compass::before {
  content: '';
  position: absolute;
  inset: 12%;
  border: 1.5px solid var(--green-1);
  border-radius: 50%;
}

/* Kompassnål */
.compass-needle {
  width: 24%;
  height: 65%;
  background: linear-gradient(
    to bottom,
    var(--text-light) 50%,
    var(--green-1) 50%
  );

  clip-path: polygon(
    50% 0%,
    100% 50%,
    50% 100%,
    0% 50%
  );

  transform: rotate(35deg);
}

/* Långsam, lekfull animation */
@keyframes figure-float {
  0%, 100% {
    transform: translateY(0) rotate(var(--rotation));
  }

  50% {
    transform: translateY(-12px) rotate(var(--rotation));
  }
}

/* Respektera användare som föredrar mindre rörelse */
@media (prefers-reduced-motion: reduce) {
  .intro-figure {
    animation: none;
    transform: rotate(var(--rotation));
  }
}

/* Diskret tillbaka-knapp */
.kompass-page > .btn-back-home {
  position: fixed;
  top: 24px;
  left: 30px;
  z-index: 110;

  display: inline-flex;
  align-items: center;

  padding: 8px 16px;
  border: 1px solid var(--green-6);
  border-radius: 999px;

  background-color: var(--green-2);
  color: var(--text-light);

  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;

  transition: all 0.2s ease;
}

.kompass-page > .btn-back-home:hover {
  background-color: var(--green-4);
  border-color: var(--green-9);
  text-decoration: none;
}

</style>