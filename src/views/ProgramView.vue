<script setup>
import { useRoute } from 'vue-router'
import allCourses from '../../server/data/all_courses.json'
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNames from '../../server/data/program_names_sv.json'

const route = useRoute()
</script>

<template>
    <h1>{{ programNames[route.params.id]?.[0] }}</h1>

    <h2>Programkod: {{ route.params.id }}</h2>
    
    <h2>Ämesfördelning:</h2>
        <div class="subject-diagram">

    <div v-for="([subject, count]) in subjectCounts" :key="subject">

        <p>{{ subject }} – {{ count }} kurser</p>

        <div class="bar-background">
            <div class="bar"
                :style="{ width: (count / subjectCounts[0][1] * 100) + '%' }">
            </div>
        </div>

    </div>

</div>
    
    
    
    
    

</template>