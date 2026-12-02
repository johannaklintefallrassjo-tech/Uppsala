<template> 
    <h1>Flyttlådan gibb</h1>
    <img src="https://mrsgadget.se/cdn/shop/products/transparent-lada-med-handtag-stor-produktbild_1400x.jpg?v=1792394715" alt="Flyttlåda">
</template>

<style>
    h1 {
        color: #990000
    }

    img {
        width: 300px
    }
</style>

<script setup>
import { ref } from 'vue'

const pastaenden = ref([
    'Jag gillar att lösa problem',
    'Jag tycker om att hjälpa människor',
    'Jag är kreativ',
    'Jag gillar matematik',
    'Jag är intresserad av teknik',
    'Jag tycker om att diskutera',
    'Jag gillar natur och miljö',
    'Jag vill förstå hur samhället fungerar',
    'Jag tycker om att skriva',
    'Jag gillar att leda andra',
    'Jag är intresserad av ekonomi',
    'Jag tycker om att experimentera'
])

const ladan = ref([])

function packa(pastaende) {
    ladan.value.push(pastaende)

    pastaenden.value = pastaenden.value.filter(
        p => p !== pastaende
    )
}
</script>