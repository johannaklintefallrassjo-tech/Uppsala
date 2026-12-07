<template> */detta är ValkompassView.vue*/
  <div>
    <h1>Valkompass</h1>
    <router-link to="/">← Tillbaka till start</router-link>
    <hr />

    <!-- Visar vilken fråga man är på -->
    <p>Fråga {{ currentIndex + 1 }} av {{ questions.length }}</p>
    <h2>{{ questions[currentIndex].text }}</h2>

    <!-- Svarsalternativ -->
    <div>
      <button
        v-for="option in options"
        :key="option.value"
        @click="selectOption(option.value)"
      >
        {{ option.label }}
        <span v-if="answers[currentIndex] === option.value"> ✓</span>
      </button>
    </div>

    <br />
    <div>
        <button @click="toggleImportant">
            {{ currentAnswer.important ? '★ Viktig fråga (vald)' : '☆ Markera som viktig fråga' }}
        </button>
    </div>
    <br />

    <!-- Navigeringsknappar -->
    <button @click="prevQuestion" :disabled="currentIndex === 0">
      Föregående
    </button>

    <button @click="nextQuestion" :disabled="currentAnswer.value === null">
      {{ currentIndex === questions.length - 1 ? 'Klar' : 'Nästa fråga' }}
    </button>

    <!-- Felsökningsrad så du ser att svaren sparas i bakgrunden -->
    <p><small>Sparade svar just nu: {{ answers }}</small></p>
  </div>
</template>

<script>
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
      questions: [
        { id: 0, category: 'programming',text: 'Jag vill ägna en stor del av utbildningen åt programmering och AI.' },
        { id: 1, category:'physics',text: 'Jag tycker det är spännande att förstå hur robotar, elektronik och fysikaliska system fungerar i verkligheten.' },
        { id: 2, category:'environment',text: 'Jag vill arbeta med energiomställning, förnybar energi och hållbart samhälle.' },
        { id: 3, category: 'economy', text: 'Jag lockas av att kombinera teknik med företagsekonomi, projektledning och ledarskap.' },
        { id: 4, category: 'bio', text: 'Jag är intresserad av kemi, bioteknik och medicinska tillämpningar.' },
      { id: 5, category: 'math', text: 'Jag tycker om avancerad matematik och abstrakt problemlösning.' }
      ],
      // Programprofiler på samma skala (-2 = stämmer helt med programmet, 2 = stämmer inte alls)
      programs: [
        {
          id: 'dv',
          name: 'Kandidatprogram i datavetenskap',
          weights: { programming: -2, physics: 1, environment: 1, economy: 1, bio: 2, math: -1 }
        },
        {
          id: 'indek',
          name: 'Civilingenjörsprogrammet i industriell ekonomi',
          weights: { programming: -1, physics: 0, environment: 0, economy: -2, bio: 2, math: -1 }
        },
        {
          id: 'elektro',
          name: 'Civilingenjörsprogrammet i elektroteknik',
          weights: { programming: -1, physics: -2, environment: -1, economy: 1, bio: 2, math: -2 }
        },
        {
          id: 'energi',
          name: 'Civilingenjörsprogrammet i energisystem',
          weights: { programming: 0, physics: -1, environment: -2, economy: -1, bio: 1, math: -1 }
        },
        {
          id: 'bioteknik',
          name: 'Civilingenjörsprogrammet i molekylär bioteknik',
          weights: { programming: 0, physics: 1, environment: -1, economy: 1, bio: -2, math: 0 }
        },
        {
          id: 'teknisk-fysik',
          name: 'Civilingenjörsprogrammet i teknisk fysik',
          weights: { programming: -1, physics: -2, environment: 0, economy: 2, bio: 1, math: -2 }
        }
      ]
    }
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

      // Gå automatiskt till nästa fråga om det inte är sista frågan
      if (this.currentIndex < this.questions.length - 1) {
        this.currentIndex++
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
      } else {
        this.isFinished = true
      }
    },
    prevQuestion() {
      if (this.currentIndex > 0) {
        this.currentIndex--
      }
    },
    restartKompass() {
      this.currentIndex = 0
      this.isFinished = false
      this.answers = {}
    }
  }
}
</script>