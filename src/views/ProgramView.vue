<script setup>
import { useRoute } from 'vue-router'
import allCourses from '../../server/data/all_courses.json'
import allStudieplaner from '../../server/data/all_studieplaner.json'
import programNames from '../../server/data/program_names_sv.json'

const route = useRoute()
</script>

<template>
    <h1>{{ programNames[route.params.id]?.[0] }}</h1>

    <h2>Kurser inom programmet:</h2>

    <div v-for="(course, code) in allCourses" :key="code">     </div>

</template>