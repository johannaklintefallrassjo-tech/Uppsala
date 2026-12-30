
<template>  
    <header class="program-banner">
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
        

        <div class="search-box">
            <img src="/img/search.webp" style="width:20px;height:20px">
            <input type="text" v-model="searchQuery" :placeholder="t.searchPlaceholder">

            <ul v-if="searchQuery !== ''" class="dropdown">
                <li v-for="item in searchResults" :key="getProgramPath(item)">
                    <router-link :to="getProgramPath(item)" @click="searchQuery = ''">
                        {{ getProgramName(item) }}
                    </router-link>
                </li>

                <li v-if="searchResults.length === 0" class="no-results">
                    {{t.ingen_match}} "{{ searchQuery }}"
                </li>
            </ul>
        </div>   
    </header>

    <div class="program-page">
        <div class="leftview">
            <img class="program-image" :src="programImages[route.params.id]">

            <p class="program-type">{{ programTypes[route.params.id.split('_')[0].slice(-2)]}}</p>

            <h1>{{ programNames[route.params.id]?.[0] }}</h1>

            <p class="program-description">
                {{ language === 'sv'
                    ? programDescriptionsSv[route.params.id]
                    : programDescriptionsEn[route.params.id] }}
            </p>

            <p class="program-teaching">
                {{ language === 'sv'
                    ? programTeachingSv[route.params.id]
                    : programTeachingEn[route.params.id] }}
            </p>

            <p class="program-career">
                {{ language == 'sv'
                    ? programCareerSv[route.params.id]
                    : programCareerEn[route.params.id] }}
            </p>
            <!-- 
            <details>
                <summary>
                    {{ language === 'sv' ? 'Läs mer' : 'Read more' }}
                </summary>
                <p>{{ programMore[route.params.id]?.[language] }}</p>
            </details>
        -->
        </div>
        
        <div class="rightview">

            <h2>{{t.Ämnesfördelning}}</h2>

            <div class="stacked-chart-wrapper">
                <div class="vertical-bar">
                    <div
                        v-for="item in programData.summaryItems"
                        :key="item.subject"
                        class="bar-segment"
                        :style="{
                            height: item.percent + '%',
                            backgroundColor: item.color
                        }"
                    ></div>
                </div>
                <ul class="legend-list">
                    <li
                        v-for="item in programData.summaryItems"
                        :key="item.subject"
                        class="legend-item"
                    >
                        <span
                            class="color-swatch"
                            :style="{ backgroundColor: item.color }"
                        ></span>

                        <span>
                        {{ language === 'en'
                        ? (classificationsEn.classifications?.[item.subject] || t.subjects?.[item.subject] || item.subject)
                        : item.subject }}
                        </span>

                        <strong>{{ item.percent }} %</strong>
                    </li>
                </ul>
            </div>
            <h2 class="studyplan-heading"> {{t.Studieplan}} </h2>

            <div class="studyplan-card">
                <details
                     v-for="(courses, semester) in studyPlan"
                        :key="semester"
                         class="studyplan-year"
                >
                    <summary>
                        <span>{{ t.Läsår }} {{ semester - Number(Object.keys(studyPlan)[0]) + 1 }}</span>
                        <span class="chevron">⌄</span>
                    </summary>

                    <ul class="course-list">
                        <li v-for="(course, index) in courses" :key="index">
                            <a
                                :href="`https://www.uu.se/utbildning/kurs?query=${course.code}`"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="course-link"
                            >
                                <span class="course-name">
                                    {{ courseNames[course.code]?.[0] || course.code }}
        
                                </span>
                                <span class="course-meta">
                                    {{ course.credits }} {{t.hp}} ↗
                                </span>
                            </a>
                        </li>
                    </ul>
                </details>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import allCourses from '../../server/data/all_courses.json'
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNamesSv from '../../server/data/program_names_sv.json'
import programNamesEn from '../../server/data/program_names_en.json'
import { computed } from 'vue'
import programImages from '../../server/data/program_images.json'
import { ref } from 'vue'
import translations from '@/data/translations.json'
import ResponsiveNav from '@/components/ResponsiveNav.vue'
import programDescriptionsSv from '../../server/data/program_descriptions_sv.json'
import programDescriptionsEn from '../../server/data/program_descriptions_en.json'
import programTeachingSv from '../../server/data/program_teaching_sv.json'
import programTeachingEn from '../../server/data/program_teaching_en.json'
import programCareerSv from '../../server/data/program_career_sv.json'
import programCareerEn from '../../server/data/program_career_en.json'
import JamforView from './JamforView.vue'
import courseNamesSv from '../../server/data/course_names_sv.json'
import courseNamesEn from '../../server/data/course_names_en.json'
import classificationsEn from '../../server/data/classifications-profiles_en.json'
import programAliases from '@/data/programAliases.json'


const route = useRoute()

const language = ref(localStorage.getItem('language') || 'sv')

const toggleLanguage = () => {
  language.value = language.value === 'sv' ? 'en' : 'sv'
  localStorage.setItem('language', language.value)
}

const courseNames = computed(() =>
  language.value === 'en' ? courseNamesEn : courseNamesSv
)

const programNames = computed(() =>
  language.value === 'en' ? programNamesEn : programNamesSv
)


const t = computed(() => translations[language.value] || {})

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

const jamfor = {
    ...JamforView.data(),
    ...JamforView.methods
}

const programData = computed(() => {
    return jamfor.getProgramData(route.params.id)
})

const { ingenjorsprogram, kandidatprogram, masterprogram } = {
    ingenjorsprogram: [
        { code: 'TEL2Y' },
        { code: 'TES2Y' },
        { code: 'TIE2Y' },
        { code: 'TIT2Y' },
        { code: 'TKT2Y' },
        { code: 'TMV2Y' },
        { code: 'TMB2Y' },
        { code: 'TST2Y' },
        { code: 'TTF2Y' },
        { code: 'TTM2Y' },
        { code: 'teknisk-matematik', name: 'Civilingenjörsprogrammet i teknisk matematik' },
        { code: 'TBY1Y' },
        { code: 'TEL1Y' },
        { code: 'TMA1Y' },
        { code: 'TME1Y' },
        { code: 'landskapsingenjor', name: 'Landskapsingenjörsprogrammet – Uppsala' }
    ],

    kandidatprogram: [
        { code: 'TBM1K' },
        { code: 'TDV1K' },
        { code: 'TEO1K' },
        { code: 'TFY1K' },
        { code: 'TGE1K' },
        { code: 'TKE1K' },
        { code: 'TKV1K' },
        { code: 'TMA1K' }
    ],

    masterprogram: [
        { code: 'TAK2M' },
        { code: 'TBT2M' },
        { code: 'TDA2M_BIMA' },
        { code: 'TBK2M' },
        { code: 'TBI2M' },
        { code: 'TDA2M' },
        { code: 'TDV2M' },
        { code: 'TEF2M' },
        { code: 'TEB2M' },
        { code: 'TFY2M' },
        { code: 'TFE2M' },
        { code: 'TGV2M' },
        { code: 'THH2M' },
        { code: 'THU2M' },
        { code: 'master-hallbar-utveckling-av-kustomraden', name: 'Masterprogram i hållbar utveckling av kustområden' },
        { code: 'TIS2M' },
        { code: 'TIL2M' },
        { code: 'TKE2M' },
        { code: 'TKT2M' },
        { code: 'TMA2M' },
        { code: 'TMV2M' },
        { code: 'TPA2M' },
        { code: 'master-tillampad-berakningsvetenskap  ', name: 'Masterprogram i tillämpad beräkningsvetenskap' },
        { code: 'TVP2N' }
    ]
}

const searchQuery = ref('')

const searchResults = computed(() => {
    const sokord = searchQuery.value.toLowerCase()
    if (!sokord) return []

    const allaAlternativ = [
        { name: t.value.valkompass, path: "/Valkompass" },
        { name: t.value.jamfor, path: "/jamfor" },
        ...ingenjorsprogram,
        ...kandidatprogram,
        ...masterprogram
    ]

    return allaAlternativ.filter(item => {
        const code = item.code || ''
        const displayName = getProgramName(item).toLowerCase()
        const codeMatch = (code || item.path || '').toLowerCase().includes(sokord)

        const aliases = item.aliases || programAliases[code] || []
        const aliasMatch = aliases.some(alias => alias.toLowerCase().includes(sokord))

        return displayName.includes(sokord) || codeMatch || aliasMatch
    })
})

function getProgramPath(item) {
    return item.path || `/program/${item.code}`
}

function getProgramName(item) {
    const code = item.code || item.path?.split('/').pop()
    const entry = programNames.value[code]

    if (Array.isArray(entry)) {
        return entry[0] || item.name || code
    }

    return entry || item.name || code
}

const programTypes = computed(() => ({
    '2Y': t.value['2Y'],
    '1Y': t.value['1Y'],
    '1K': t.value['1K'],
    '2M': t.value['2M'],
    '2N': t.value['2N']
}))


const studyPlan = computed(() => {
    const semesters = {}

    for (const [code, course] of Object.entries(allStudieplaner)) {
        for (const program of course.in_programs) {
            if (program.program == route.params.id) {
                for (const period of program['semester-period']) {
                    const semester = Math.ceil(period.semester / 2)

                    if (!semesters[semester]) {
                        semesters[semester] = [] 
                    }
                if (!semesters[semester].some(c => c.code === code)) {    
                    semesters[semester].push({
                        code: code,
                        credits: course.credits,
                        period: period.period
                        
                    })
                }
            }
        }
    }
}
    return semesters
})

</script>

<style scoped>
.program-banner {
    width: 100%;
    height: 80px;
    background-color: #192F29;
    color: #1F3A33;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    padding: 0 clamp(18px, 4vw, 48px);
    box-sizing: border-box;
    position: relative;
}

.banner-title {
    font-family: 'Libre Caslon Display', serif;
    font-size: 30px;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
}

.program-header {
    width: 50%;
    text-align: left;
    margin-left: 20px;
    font-size: 16px;
    margin: 0;
}

.program-image {
    width: 100%;
    height: 42vh;
    object-fit: cover;
    border-radius: 6px;
    display: block;
    margin: 0;
    margin-bottom: 0;
}

.program-type {
    font-family: 'Libre Caslon Display', serif;
  font-size: clamp(22px, 2.5vw, 38px);
  font-weight: 400;
    font-size: 13px;
    color: #9DB4A0;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin: 0;
}

.program-description, .program-teaching, .program-career {
    font-family: 'DM Sans', serif;
  font-size: clamp(10px, 1.5vw, 15px);
  font-weight: 400;
    line-height: 1.6;
    color: #D1DCD2;
    margin: 0;
}

.program-page {
    background-color: #1F3A33;
    color: #F3F3EB;
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: flex-start;
    padding-bottom: 90px; 
    box-sizing: border-box;
}

.leftview {
    width: 50%;
    padding: 30px;
    box-sizing: border-box;
    text-align: left;
    font-family: 'Libre Caslon Display', serif;
  font-size: clamp(22px, 2.5vw, 38px);
  font-weight: 400;

    display: flex;
    flex-direction: column;
    gap: 12px;
}

.leftview h1 {
    margin: 0;
    font-size: clamp(22px, 2.2vw, 35px);
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #F3F3EB;
    overflow-wrap: normal;
    word-break: normal;
    hyphens: none;
    line-height: 1;
}

.rightview {
    width: 50%;
    padding: 30px;
    box-sizing: border-box;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 12px;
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
    display: flex;
    align-items: center;
    align-self: center;
    gap: clamp(4px, 0.6vw, 8px);
    width: 30%;
    max-width: 300px;
    flex: 0 1 300px;
    min-width: 0;
    box-sizing: border-box;
    margin-left: auto;
    border: 1px solid rgba(247, 243, 235, 0.6);
    border-radius: 10px;
    padding: clamp(5px, 1vw, 10px)
             clamp(8px, 1.3vw, 20px);
    background-color: rgba(31, 58, 51, 0.55);
    backdrop-filter: blur(6px);
}

.search-box input {
    width: 100%;
    min-width: 0;
    font-size: clamp(12px, 1.2vw, 16px);
    background-color: transparent;
    border: none;
    outline: none;
    color: #F7F3EB;
}

.search-box input::placeholder {
    color: #DCE5D8;
}

.search-box:focus-within {
    border-color: #F7F3EB;
}

.dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    width: 100%;
    background: #9AB099;
    list-style: none;
    padding: 0;
    margin: 4px 0 0 0;
    z-index: 100;
}

.dropdown li a {
    display: block;
    padding: 8px;
    color: #1F3A33;
    text-decoration: none;
}

.search-box img {
    width: 20px;
    height: 20px;
    margin: 0;
    filter: brightness(0) invert(1);
}

.stacked-chart-wrapper {
    font-family:'DM Sans', sans-serif;
    display: flex;
    gap: 25px;
    background-color: transparent;
    color: #F7F3EB;
    border-radius: 6px;
    padding: 12px 0;
    align-items: stretch;
}

.vertical-bar {
    width: 70px;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
}

.bar-segment {
    width: 100%;
}

.legend-list {
    list-style: none;
    padding: 0;
    margin: 0;
    flex: 1;
}

.legend-item {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
}

.color-swatch {
    width: 15px;
    height: 15px;
    border-radius: 3px;
    flex-shrink: 0;
}

.legend-item strong {
    margin-left: auto;
}

.rightview h2 {
    font-family: 'Libre Caslon Display', serif;
  font-size: clamp(18px, 2.0vw, 32px);
  font-weight: 400;
    color: #F7F3EB;
    letter-spacing: 2px;
    text-transform: uppercase;
    padding: 0;
    margin: 0;
}

.rightview h2.studyplan-heading {
    margin-top: 25px;
}

.studyplan-card {
    background-color: transparent;
    border: none;
    border-radius: 6px;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.studyplan-year {
    background-color: #2B453D;
    border: 1px solid #6E886B;
    border-radius: 6px;
    overflow: hidden;
}

.studyplan-year summary {
    padding: 14px 18px;
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    color: #F7F3EB;
    cursor: pointer;
    list-style: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    outline: none;
    transition: background-color 0.2s ease;
}

.studyplan-year summary::-webkit-details-marker {
    display: none; /* Tar bort standardpilen i Safari/Chrome */
}

.studyplan-year summary:hover {
    background-color: #4E6558;
}

.chevron {
    font-size: 1.2rem;
    line-height: 1;
    transition: transform 0.2s ease;
}

.studyplan-year[open] .chevron {
    transform: rotate(180deg);
}

.course-list {
    list-style: none;
    margin: 0;
    padding: 4px 12px 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.course-link {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    border-radius: 8px;
    background-color: rgba(255, 255, 255, 0.05);
    color: #DCE5D8;
    text-decoration: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;
}

.course-link:hover {
    background-color: #9AB099;
    color: #1F3A33;
    transform: translateX(4px);
}

.course-meta {
    font-size: 0.85rem;
    opacity: 0.85;
    white-space: nowrap;
    margin-left: 12px;
}

.btn-back-home {
    display: inline-flex;
    align-items: center;
    padding: 8px 16px;
    border: 1px solid #F7F3EB;
    border-radius: 10px;
    background-color: #F7F3EB;
    color: #1F3A33;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8rem;
    font-weight: 500;
    text-decoration: none;
    transition: all 0.2s ease;
}

.btn-back-home:hover {
    background-color: #DCE5D8;
    border-color: #DCE5D8;
    text-decoration: none;
}

.lang-switch {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    background: rgba(31, 58, 51, 0.55);
    border: 1px solid rgba(247, 243, 235, 0.6);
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

</style>
