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
import programDescriptions from '../../server/data/program_descriptions.json'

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

const programTypes = {
    '2Y': 'Civilingenjör - 300hp',
    '1Y': 'Högskoleingenjör - 180hp',
    '1K': 'Kandidat - 180hp',
    '2M': 'Master - 120hp',
    '2N': 'Magister - 60hp'
}

</script>

<style scoped>
.program-header {
    width: 50%;
    text-align: left;
    margin-left: 20px;
    margin-top: 30px;
    font-size: 16px;
}

.program-type {
    font-family: Arial, sans-serif;
    font-size: 13px;
    color: #9DB4A0;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-top: 20px;
    margin-bottom: 0px;
}

.program-image {
    width: 100%;
    height: 55vh;
    object-fit: cover;
    border-radius: 18px;
    display: block;
}

.program-description {
    font-family: Arial, sans-serif;
    font-size: 16px;
    line-height: 1.6;
    color: #D1DCD2;
    margin-top: 12px;
}

.program-page {
    background-color: #1E3A33;
    color: #F3F3EB;
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: flex-start;

.leftview {
    width: 50%;
    padding: 30px;
    box-sizing: border-box;
    text-align: left;
    font-family: "Times New Roman", serif;
}

.leftview h1 {
    margin-top: 10px;
    font-size: 38px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #F3F3EB;
}

.rightview {
    width: 50%;
    padding: 30px;
    box-sizing: border-box;
    text-align: left;
}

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

            <p class="program-type">{{ programTypes[route.params.id.split('_')[0].slice(-2)]}}</p>

            <h1>{{ programNames[route.params.id]?.[0] }}</h1>

            <p class="program-description">{{ programDescriptions[route.params.id]}}</p>
        </div>
        
        <div class="rightview">
            <h2>Programkod: {{ route.params.id }}</h2>

            <h2>Ämesfördelning:</h2>

            <div v-for="(count, subject) in subjectCounts" :key="subject">
                <p>{{subject}}: {{count}} kurser</p>
            </div>
        </div>
    </div>
</template>