<template> 
    <header class="page-header">
      <img
        class="banner-bg"
        src="/img/valkompass.jpg"
        alt=""
      />
        <div class="banner-fog" aria-hidden="true"></div>
       <div class="hero-inner">
        <div class="hero-eyebrow">
          <img src="/img/Uppsala-logo.png" alt="Uppsala universitet" class="hero-seal" />
          <span>{{ language === 'sv' ? 'Uppsala universitet' : 'Uppsala University' }}</span>
        </div>

        <h1 class="hero-title">{{ t.valkompass }}</h1>

        <p class="hero-subtitle">
          {{ t.discover }}
        </p>
      </div>
    </header>

    <div :class="['kompass-page', {'kompass-result-mode' : isFinished }]">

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


      <button
          v-if="hasStarted && !isFinished"
          @click="restartKompass"
          class="btn-restart-top"
        >
        ↺ {{t.Börja_om}}
      </button>

      <!--Header enbart på resultatsidan-->
      <h1 v-if="isFinished">{{t.Valkompass_Resultat}}</h1>
      <hr v-if="isFinished" />

      <!--Valkompassens välkomstsida-->
      <div v-if="!hasStarted" class="kompass-intro">
        <!--figurererna-->
        <div class="intro-figures">
          <div class="intro-figure figure-compass">
            <div class="compass-needle"></div>
          </div>
        </div>

        <span class="intro-eyebrow">{{t.hitta}}</span>

        <h1>{{t.rubrik_valkompass}}</h1>

        <p class="intro-description">
          {{t.discover}}
        </p>

        <div class="intro-info">
          <span>⌛{{t.Några_minuter}}</span>
          <span>★ {{ questions.length }} {{t.frågor}}</span>
        </div>

        <button
          class="btn-start"
          @click="startKompass"
        >
          {{t.Starta_valkompassen}} ➜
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
          <p>{{ t.fråga }} {{ index + 1 }} {{ t.av }} {{ questions.length }}</p>
          <h2>{{ language === 'en' ? (question.question_en || question.question) : question.question }}</h2>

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
              <span class="option-label">{{ language === 'en' ? (option.label_en || option.label) : option.label }}</span>
            </button>
          </div> 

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
            ? '★ '+ t.viktig_fråga_vald
            : '☆ '+ t.viktig_fråga }}    
            </button>
          </div>

          <div v-if="index === currentIndex && !isFinished" class="nav-buttons">
              <button
                @click="prevQuestion"
                :disabled="currentIndex === 0"
                class="btn-prev"
              >
              ← {{t.Föregående}}
            </button>

            <button 
              @click="nextQuestion"
              :disabled="currentAnswer.value === null"
              class="btn-next"
            >
              {{ currentIndex === questions.length - 1 
              ? t.Klar
              : t.Nästa_fråga+'→' }}
            </button>
            </div>
          </div>

          <hr />
        </div>
      </div>
    

    <div v-if="isFinished" id="results" class="results-layout">

      <!-- Vänster Sida -->
      <div class="results-left">
        <h2>{{t.top_fem}}</h2>
        <div 
          v-for= "(program, idx) in topFivePrograms" 
          :key="program.id"
          class="result-item"
        >
        <h3>
          <router-link :to=" '/program/'+program.id" class="program-link">
            {{ idx + 1 }}. {{ program.name }}
          </router-link>
        </h3>
        <p>{{ t.program_matchning }} {{ program.matchPercent }}% </p>
      </div>

        <button 
          class="btn-prev"
          @click="restartKompass">
          {{t.Gör_om}}
        </button>
      </div>

      <!-- Höger Sida -->
      <div class="results-right">
        <h2>{{t.Om_utbildningarna}}</h2>
        <div class="program-info-scroll">
          <div 
            v-for= "(program, idx) in topFivePrograms" 
            :key="program.id"
            class="program-info-card"
          >
            <span class="program-rank">
              Matchning {{ idx + 1 }}
            </span>
            
            <h3>
              <router-link :to=" '/program/'+program.id" class="program-link">
            {{ program.name }}
              </router-link>
            </h3>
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
import translations from '@/data/translations.json'
import io from 'socket.io-client'
const socket = io('localhost:3000')

export default {
  name: 'ValkompassView',
  data() {
    return {
      language: 'sv',
      hasStarted: false,
      currentIndex: 0, // Håller koll på vilken fråga som visas (0 = första)
      isFinished:false,
      answers: {},     // Sparar användarens svar, t.ex. { 0: 2, 1: -1 }
      options: [
 { label: 'Stämmer inte alls', label_en: 'Strongly disagree', value: 2 },
  { label: 'Stämmer ganska dåligt', label_en: 'Disagree', value: 1 },
  { label: 'Varken eller', label_en: 'Neutral', value: 0 },
  { label: 'Stämmer ganska bra', label_en: 'Agree', value: -1 },
  { label: 'Stämmer helt', label_en: 'Strongly agree', value: -2 }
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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  },

  computed:{
    t() {
      return translations[this.language]  || {}
    },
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

              return{...program, matchPercent}
            })
        .sort((a, b) => b.matchPercent - a.matchPercent)
    },
    topFivePrograms() {
        return this.rankedPrograms.slice(0, 5)
    }
},
  methods: {
    toggleLanguage() {
      this.language = this.language === 'sv' ? 'en' : 'sv'
    },
    startKompass(){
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
        document
        .getElementById('question-' + this.currentIndex)
        .scrollIntoView({behavior: 'smooth', block: 'center'})
      })
    } else {
        this.isFinished = true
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
          document
          .getElementById('question-' + this.currentIndex)
          .scrollIntoView({behavior: 'smooth',block: 'center'})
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
    },
    resetToIntro() {
      this.hasStarted = false
      this.isFinished = false
      this.currentIndex = 0
      this.answers = {}
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
}
</script>

<style scoped>

@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&display=swap');

.kompass-page{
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
  background-color: var(--green-1); /*  Bakgrundsfärg till valkompasssidan */
  color: var(--text-light);
  font-family: 'DM Sans', sans-serif;
  padding: 24px 40px;
  box-sizing: border-box;
  text-align: center;
}

.kompass-page > h1 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(2rem, 3.5vw, 3.5rem);
  font-weight: 400;
  color: var(--text-light);
  margin: 0 0 12px 0;
}

.kompass-page > hr,
.divider,
.current-question hr,
.previous-question hr {
  border: none;
  border-top: 1px solid #4B536D;
}

/*Gjorde denna för att förhindra att själva webbsidan scrollas */
:global(html:has(.kompass-result-mode)),
:global(body:has(.kompass-result-mode)) {
  overflow: hidden;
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
  border-radius: 10px;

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
.kompass-page > .btn-restart-top {
  position: fixed;
  top: 24px;
  right: 30px;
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

.kompass-page > .btn-restart-top:hover {
  background-color: var(--green-4);
  border-color: var(--green-9);
  text-decoration: none;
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
  border-radius: 10px;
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

.figure-compass {
  background-color: var(--green-9);
  border-radius: 50%;
  border: 5px solid var(--green-4);
  box-sizing: border-box;
  width: clamp(100px, 13vw, 170px);
  --rotation: 8deg;
}

.figure-compass::before {
  content: '';
  position: absolute;
  inset: 12%;
  border: 1.5px solid var(--green-1);
  border-radius: 50%;
}

.compass-needle {
  width: 24%;
  height: 65%;
  background: linear-gradient(to bottom, var(--text-light) 50%, var(--green-1) 50%);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  transform: rotate(35deg);
}

@keyframes figure-float {
  0%, 100% { transform: translateY(0) rotate(var(--rotation)); }
  50% { transform: translateY(-12px) rotate(var(--rotation)); }
}

@media (prefers-reduced-motion: reduce) {
  .intro-figure {
    animation: none;
    transform: rotate(var(--rotation));
  }
}

/* =========================================
   FRÅGESIDAN
   ========================================= */
.questions-container {
  padding-top: 20vh;
  padding-bottom: 20vh;
  text-align: center;
}

.current-question,
.previous-question {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.current-question {
  min-height: 50vh;
  font-size: 1.2rem;
  opacity: 1;
}

.previous-question {
  min-height: 30vh;
  font-size: 0.9rem;
  opacity: 0.4;
}

.current-question > p,
.previous-question > p {
  color: var(--green-9);
  font-weight: 600;
}

.current-question h2,
.previous-question h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  color: var(--text-light);
}

.current-question h2 {
  font-size: 1.8rem;
}

.previous-question h2 {
  font-size: 1.2rem;
}

.options-grid {
  display: flex;
  justify-content: center;
  gap: 16px;
  width: 100%;
  max-width: 900px;
  margin-top: 24px;
}

.option-card {
  flex: 1;
  min-height: 130px;
  padding: 20px 12px;
  background-color: var(--green-2);
  border: 2px solid var(--green-6);
  border-radius: 5px;
  color: var(--text-light);
  font-family: 'DM Sans', sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-card:hover:not(:disabled) {
  background-color: var(--green-4);
  border-color: var(--green-9);
  transform: translateY(-2px);
}

.option-card.selected,
.option-card.selected:hover:not(:disabled) {
  background-color: var(--green-5);
  border-color: var(--green-9);
  outline: 3px solid var(--text-light);
  outline-offset: 4px;
}

.option-number {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--green-1);
  border: 1px solid var(--green-6);
  color: var(--text-light);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.option-card.selected .option-number {
  background-color: var(--text-light);
  border-color: var(--green-9);
  color: var(--green-1);
}

.option-label {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-light);
  text-align: center;
}

/* Instämmandeskala – fem gröna nyanser */
.likert-scale .option-card:nth-child(1) { --card-color: var(--green-9); --card-text: var(--text-dark); }
.likert-scale .option-card:nth-child(2) { --card-color: var(--green-7); --card-text: var(--text-dark); }
.likert-scale .option-card:nth-child(3) { --card-color: var(--green-5); --card-text: var(--text-light); }
.likert-scale .option-card:nth-child(4) { --card-color: var(--green-4); --card-text: var(--text-light); }
.likert-scale .option-card:nth-child(5) { --card-color: var(--green-2); --card-text: var(--text-light); }

.likert-scale .option-card {
  background-color: var(--card-color);
  border-color: var(--green-6);
}

.likert-scale .option-card .option-label,
.likert-scale .option-card.selected .option-label {
  color: var(--card-text);
}

.likert-scale .option-number {
  background-color: var(--green-1);
  border-color: var(--green-9);
  color: var(--text-light);
}

.likert-scale .option-card:hover:not(:disabled) {
  background-color: var(--card-color);
  border-color: var(--text-light);
}

.likert-scale .option-card.selected,
.likert-scale .option-card.selected:hover:not(:disabled) {
  background-color: var(--card-color);
  border-color: var(--text-light);
  outline: 3px solid var(--text-light);
  outline-offset: 4px;
}

.likert-scale .option-card.selected .option-number {
  background-color: var(--text-light);
  border-color: var(--green-1);
  color: var(--green-1);
}

/* Avdelningslinje & knapprad */
.divider {
  max-width: 900px;
  margin: 28px 0 20px 0;
}

.question-footer {
  width: 100%;
  max-width: 900px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.nav-buttons {
  display: flex;
  gap: 12px;
}

.btn-important,
.btn-prev {
  padding: 12px 22px;
  background-color: var(--green-2);
  border: 1.5px solid var(--green-6);
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-light);
  cursor: pointer;
}

.btn-important:hover:not(:disabled),
.btn-prev:hover:not(:disabled) {
  background-color: var(--green-4);
  border-color: var(--green-9);
}

.btn-important.active {
  background-color: var(--green-9);
  border-color: var(--text-light);
  color: var(--green-1);
}

.btn-prev:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-next {
  padding: 12px 26px;
  background-color: var(--green-9);
  border: none;
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--green-1);
  cursor: pointer;
}

.btn-next:hover:not(:disabled) {
  background-color: var(--green-7);
  color: var(--text-dark);
}

.btn-next:disabled {
  background-color: var(--green-2);
  color: var(--green-9);
  cursor: not-allowed;
}

.questions-container button:focus-visible {
  outline: 3px solid var(--green-9);
  outline-offset: 4px;
}

/* =========================================
   RESULTATSIDAN
   ========================================= */
.kompass-result-mode {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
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

.results-layout h2 {
  font-family: 'Libre Caslon Display', serif;
  font-weight: 400;
  color: var(--text-light);
}

.program-link {
  display: inline-block;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.program-link:hover {
  text-decoration: underline;
  transform: scale(1.04);
}
/* Vänster sida – rankade matchningar */
.results-left {
  padding: 8px 20px;
  overflow-y: auto;
  min-height: 0;
}

.results-left h2 {
  font-size: clamp(1.3rem, 2vw, 2rem);
  margin: 0 0 clamp(12px, 2vh, 24px) 0;
}

.results-left .result-item {
  margin-bottom: clamp(8px, 1.6vh, 18px);
}

.results-left .result-item h3 {
  font-family: 'Libre Caslon Display', serif;
  margin: 0 0 4px 0;
  line-height: 1.1;
  font-weight: 400;
  color: var(--text-light);
}

.results-left .result-item p {
  margin: 0;
  font-weight: 500;
  line-height: 1.3;
  color: var(--green-9);
}

.results-left .result-item:nth-of-type(1) {
  padding-bottom: clamp(8px, 1.5vh, 16px);
  border-bottom: 1px solid var(--green-4);
}

.results-left .result-item:nth-of-type(1) h3 { font-size: clamp(1.4rem, 2.8vw, 2.4rem); }
.results-left .result-item:nth-of-type(2) h3 { font-size: clamp(1.2rem, 1.8vw, 1.9rem); }
.results-left .result-item:nth-of-type(3) h3 { font-size: clamp(1.1rem, 1.5vw, 1.6rem); }
.results-left .result-item:nth-of-type(4) h3,
.results-left .result-item:nth-of-type(5) h3 {
  font-size: clamp(0.95rem, 1.3vw, 1.4rem);
  color: var(--green-9);
}

.results-left .result-item:nth-of-type(1) p { font-size: clamp(0.85rem, 1.15vw, 1.2rem); font-weight: 700; }
.results-left .result-item:nth-of-type(2) p { font-size: clamp(0.8rem, 1vw, 1.05rem); }
.results-left .result-item:nth-of-type(n + 3) p { font-size: clamp(0.7rem, 0.85vw, 0.9rem); }

.results-left .btn-prev {
  margin-top: 8px;
  padding: 10px 18px;
  font-size: clamp(0.7rem, 0.9vw, 0.9rem);
}

/* Höger sida – programkort & scroll */
.results-right {
  background-color: var(--green-2);
  border: 1.5px solid var(--green-4);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.results-right > h2 {
  font-size: clamp(1.4rem, 2.5vw, 2.5rem);
  margin: 0 0 20px 0;
}

.program-info-scroll {
  overflow-y: scroll;
  overflow-x: hidden;
  flex: 1;
  min-height: 0;
  padding-right: 15px;
  scrollbar-gutter: stable;
  overscroll-behavior: contain;
}

.program-info-card {
  background-color: var(--green-3);
  border: 1.5px solid var(--green-8);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 18px;
  min-height: 22vh;
  box-sizing: border-box;
}

.program-info-card h3 {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(1.2rem, 1.8vw, 2rem);
  font-weight: 400;
  color: var(--text-light);
  margin: 12px 0 8px 0;
}

.program-info-card p {
  font-size: clamp(0.8rem, 1.1vw, 1.2rem);
  line-height: 1.7;
  color: var(--text-muted);
}

.program-info-card .program-match {
  font-weight: 600;
  color: var(--green-9);
}

.program-rank {
  display: inline-block;
  background-color: var(--green-1);
  color: var(--green-9);
  border: 1px solid var(--green-9);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: clamp(0.65rem, 0.9vw, 0.95rem);
  font-weight: 500;
}

/* Scrollreglage */
.program-info-scroll::-webkit-scrollbar {
  width: 12px;
}

.program-info-scroll::-webkit-scrollbar-track {
  background-color: var(--green-2);
  border-radius: 10px;
}

.program-info-scroll::-webkit-scrollbar-thumb {
  background-color: var(--green-6);
  border-radius: 10px;
  border: 2px solid var(--green-2);
}

.program-info-scroll::-webkit-scrollbar-thumb:hover {
  background-color: var(--green-9);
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


.kompass-page:has(.questions-container)::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: clamp(100px, 14vh, 150px);

  background: linear-gradient(
    to bottom,
    var(--green-1) 0%,
    var(--green-1) 40%,
    rgba(31, 58, 51, 0.85) 55%,
    rgba(31, 58, 51, 0.4) 75%,
    transparent 100%
  );

  z-index: 100;
  pointer-events: none;
}


.page-header {
  position: relative;
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 60px clamp(15px, 13vw, 200px);
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding-left: clamp(24px, 6vw, 96px);
  z-index: 1;
}

.banner-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
  z-index: -1;
}

<<<<<<< HEAD
.page-header::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(31, 58, 51, 0.85) 0%, rgba(31, 58, 51, 0.45) 45%, rgba(31, 58, 51, 0.15) 100%),
    linear-gradient(180deg, rgba(31, 58, 51, 0.55) 0%, rgba(31, 58, 51, 0.05) 45%, #1F3A33 100%);
  pointer-events: none;
  z-index: 0;
}

.hero-inner {
  position: relative;
  z-index: 2;
  width: min(1200px, 92%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.hero-eyebrow {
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

.hero-seal {
  width: clamp(32px, 3vw, 44px);
  height: auto;
  flex-shrink: 0;
}

.hero-title {
  margin: 0;
  padding: 0;
  max-width: 15ch;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(38px, 5vw, 72px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: 0.01em;
  color: #F7F3EB;
  align-items: left;
}

.hero-subtitle {
  margin: 20px 0 0;
  max-width: 44ch;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(15px, 1.3vw, 19px);
  line-height: 1.5;
  color: #9AB099;
=======
.logo {
 text-transform: uppercase;
      position: relative;
    overflow: visible;
    background-color: transparent;
    padding: 0 clamp(15px, 13vw, 200px);
    margin: 0;
    width: 100%;
    top: -5vh;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
      font-family: 'Libre Caslon Display', serif;
      letter-spacing: 0.2em;
      font-size: clamp(60px, 6vw, 100px);
      font-weight:700;
      text-decoration: none;
      color: white;
>>>>>>> d7bae33ba4536cde11d784a33d055eba5ca668ab
}





.banner-fog {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    linear-gradient(
      180deg,
          linear-gradient(90deg, rgba(31, 58, 51, 0.85) 0%, rgba(31, 58, 51, 0.45) 45%, rgba(31, 58, 51, 0.15) 100%),
    ),
    radial-gradient(
      circle at 50% 45%,
        linear-gradient(180deg, rgba(31, 58, 51, 0.55) 0%, rgba(31, 58, 51, 0.05) 45%, #1F3A33 100%);
    );
}




</style>