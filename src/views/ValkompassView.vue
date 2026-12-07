<template> */detta är ValkompassView.vue*/
  <div>
    <h1>Valkompass</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />
    <div class="questions-container" v-if="!isFinished">
      <div
        v-for="(question, index) in questions.slice(0, currentIndex + 1)"
        :key="question.id"
        :id="'question-' + index"
        :class="{
          'previous-question': index < currentIndex,
          'current-question' : index === currentIndex
        }"
      > 
        <p>Fråga {{ index + 1 }} av {{ questions.length }}</p>
        <h2>{{ question.question }}</h2>

        <div>
          
          <button
            v-for="option in options"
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
          @click="toggleImportant"
          :disabled="index !== currentIndex || isFinished"
        >
          {{  answers[question.id]?.important 
          ? '★ Viktig fråga (vald)'
          : '☆ Markera som viktig fråga' }}
        </button>

        <br />

        <div v-if="index === currentIndex && !isFinished">
          <button @click="prevQuestion" 
          :disabled="currentIndex === 0"
          >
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
      <h2>Ditt resultat</h2>
      <div v-for="program in rankedPrograms" :key="program.id">
        <h3>{{ program.name }}</h3>
        <p>Match: {{ program.matchPercent }}% matchning</p>
      </div>

      <button @click="restartKompass">
        Gör om programmkompassen
      </button>
    </div>

    
  </div>
</template>

<script>
import questions from '../data/questions.json'
import programs from '../data/programWeights.json'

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
      programs: programs
          
    }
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
        return this.programs
        .map(program => {
            let totalDiff = 0
            let maxPossibleDiff = 0

            this.questions.forEach(question => {
                const answer = this.answers[question.id]
                if (answer && answer.value !== null && answer.value !== undefined) {
                    const multiplier = answer.important ? 2 : 1
                    const programValue = program.weights[question.category]
                     totalDiff += Math.abs(answer.value - programValue) * multiplier
                    maxPossibleDiff += 4 * multiplier
                }
            })
            const matchPercent =
            maxPossibleDiff === 0
              ? 0
              : Math.round(((maxPossibleDiff - totalDiff) / maxPossibleDiff) * 100)

          return {
            ...program,
            matchPercent
          }
        })
        .sort((a, b) => b.matchPercent - a.matchPercent)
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
        this.currentIndex++
       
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
        this.currentIndex--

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