<script setup>
import { useRoute } from 'vue-router'
import allCourses from '../../server/data/all_courses.json'
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNames from '../../server/data/program_names_sv.json'
import { computed } from 'vue'
import programImages from '../../server/data/program_images.json'
import { ref } from 'vue'
import translations from '@/data/translations.json'
import ResponsiveNav from '@/components/ResponsiveNav.vue'

const route = useRoute()

const subjectCounts = computed (() => {
    const counts = {}

    for (const course of Object.values(allCourses)) {
        if (course.in_programs.some(p => p.program == route.params.id)) {
            for (const classification of course.classifications) {
                const subject = classification.slice(0, -4)
                counts[subject] = (counts[subject] || 0) + course.credits
            }
        } 
    }

    return counts
})

const language = ref('sv')
const searchQuery = ref('')

const t = computed(() => {
    return translations[language.value]
})

function toggleLanguage() {
    language.value = language.value === 'sv' ? 'en' : 'sv'
}

const searchResults = computed(() => {
    const sokord = searchQuery.value.toLowerCase()

    const allaAlternativ = [
        { name: "Valkompass", path: "/Valkompass" },
        { name: "Jämför program", path: "/jamfor" },
        ...ingenjorsprogram,
        ...kandidatprogram,
        ...masterprogram
    ]

    return allaAlternativ.filter(item =>
        item.name.toLowerCase().includes(sokord)
    )
})

</script>

<style scoped>
.program-header {
    width: 50%;
    text-align: left;
    margin-left: 20px;
    margin-top: 30px;
    font-size: 16px;
}

.program-image {
    width: 100%;
    height: 66vh;
    object-fit: cover;
}

.program-page {
    background-color: #161b20;
    color: #F3F3F3;
    min-height: 100vh;
    width: 100%;

.nav-tools {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-left: auto;
    gap: 20px;
}

.search-box {
    position: relative;
    desiplay: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
}

.search-box img {
    width: 20px;
    height: 20px;
    margin: 0;
}
}

</style>

<template>
    <header class="header">
        <ResponsiveNav :hideNav="false">

            <div class="nav-tools">    
                <img
                    @click="toggleLanguage"
                    :src="language === 'sv' ? '/img/uk_flag.webp' : '/img/sweden_flag.webp'"
                    :alt="t.flagAlt"
                    style="cursor: pointer; height: 40px; width: 90px; padding: 10px"
                >

                <div class="search-box">

                    <img src="/img/search.webp" style="width: 20px; height: 20px">

                <input
                    type="text"
                    v-model="searchQuery"
                    :placeholder="t.searchPlaceholder"
                >

                <ul v-if="searchQuery !== ''" class="dropdown">
                    <li v-for="item in searchResults" :key="item.path">
                        <router-link :to="item.path">
                            {{ item.name }}
                        </router-link>
                    </li>
                </ul>
            </div>
        </div>
    </ResponsiveNav>
    </header>
    
    <div class="program-page">
        <div class="leftview">
            <img class="program-image":src="programImages[route.params.id]">
            <h1>{{ programNames[route.params.id]?.[0] }}</h1>
        </div>

        <h2>Programkod: {{ route.params.id }}</h2>
    
        <h2>Ämesfördelning:</h2>

        <div v-for="(count, subject) in subjectCounts" :key="subject">
            <p>{{subject}}: {{count}} kurser</p>
        </div>
    </div>

</template>