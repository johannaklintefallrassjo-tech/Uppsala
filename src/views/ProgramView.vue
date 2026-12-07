<script setup>
import { useRoute } from 'vue-router'
import allCourses from '../data/all_courses.json'
import allStudieplaner from '../data/all_studieplaner.json'
import programNames from '../../server/data/program_names_sv.json'

const route = useRoute()
</script>

<template>
    <h1>{{ programNames[route.params.id]?.[0] }}</h1>
</template>