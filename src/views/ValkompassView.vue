<template> 
  <div>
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

        <div>
          
          <button
            v-for="option in (question.customOptions || options)"
            :key="option.value"
            @click="selectOption(option.value)"
            :disabled="index !== currentIndex || isFinished"
          >
            {{ option.label }}
            <span v-if="answers[question.id]?.value === option.value">
              ✓
            </span>
          </button>
        </div>

        <br />

        <button 
        v-if = "!question.customOptions"
          @click="toggleImportant"
          :disabled="index !== currentIndex || isFinished"
        >
          {{  answers[question.id]?.important 
          ? '★ Viktig fråga (vald)'
          : '☆ Markera som viktig fråga' }}
        </button>

        <br />

        <div v-if="index === currentIndex && !isFinished">
          <button @click="prevQuestion" :disabled="currentIndex === 0">
            ← Föregående
          </button>

          <button 
            @click="nextQuestion"
            :disabled="currentAnswer.value === null"
          >
            {{ currentIndex === questions.length - 1 
            ? 'Klar' 
            : 'Nästa fråga→' }}
          </button>
        </div>
        <hr />
      </div>
    </div>

    <div v-if="isFinished" id="results">
      <h2>Här är dina topp 5 matchningar</h2>
      <div v-for= "(program, idx) in topFivePrograms" :key="program.id">
        <h3>{{ idx + 1 }}. {{ program.name }}</h3>
        <p>Matchning: {{ program.matchPercent }}% </p>
      </div>

      <button @click="restartKompass">
        Gör om programmkompassen
      </button>
    </div>

    
  </div>
</template>

<script>
import questions from '../data/questions.json'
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
        { label: 'Stämmer dåligt', value: 1 },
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

        this.$nextTick(() => {
          document.getElementById('results').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'})
        })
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

</style>