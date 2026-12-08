<template>
  <header>
    <div v-bind:class="['hamburger', {'close': !hideNav}]" 
         v-on:click="toggleNav">
    </div>
    <div class="logo">
      <img src="/img/Uppsala_logo.png">
      Uppsala Universitet
      Teknisk-Naturvetenskapliga Fakulteten 
    </div>
  </header>
  <ResponsiveNav v-bind:hideNav="hideNav">
    <button v-on:click="switchLanguage" style="background: none; border: none; cursor: pointer;">
    <img src="/img/uk_flag.webp" style="width:75px;height:50px">
      {{ uiLabels.changeLanguage }}
    </button>

<div class="search-box">
  <input type="text" v-model="searchQuery" placeholder="Sök...">

  <ul v-if="searchQuery !== ''" class="dropdown">
    <li v-for="item in searchResults" :key="item.path">
      <router-link :to="item.path">{{ item.name }}</router-link>
    </li>
  </ul>
</div>

  </ResponsiveNav>




<p> 
Välkommen till Teknisk-Naturvetenskapliga Fakulteten vid Uppsala Universitet! Inom teknisk-Naturvetenskapliga Fakulteten inkluderas alla ingenjörer och tekniska kandidat- och masterprogram. 
Vill du veta vad du ska studera? Testa vårt valkompass nedan där du kan besvara olika frågor för att hitta ditt optimala program. Annars kan du testa vår funktion där du kan jämföra olika program för att lära dig mer om skillnaden mellan våra unika program. 
</p>


<section id="games">
<div class="wrapper">

            <router-link to="/Valkompass" class="game-link">
            <h2>Valkompass</h2>
            <img src="/img/kompass.png" style="width:200px;height:200px">
            <p>Svara på frågor för att ta reda på vilken program som passar dig bäst!</p>
            </router-link>

            <router-link to="/jamfor" class="game-link">
            <h2>Jämför program</h2>
            <img src="/img/scale.png" style="width:200px;height:200px">
            <p>Klicka på flera program samtidigt för att jämföra olika program</p>
            </router-link>
        </div>

        </section>


<p>Nedan kan du se alla program</p>

        <div class="tables-container">
<div class="table-column">


<table>
<tr><th>Ingenjörsprogram</th></tr>

<tr v-for="program in filteredIngenjor" :key="program.path">
        <td><router-link :to="program.path">{{ program.name }}</router-link></td>
      </tr>
</table>
</div>
 
  <div class="table-column">

<table>
<tr><th>Kandidatprogram</th></tr>

<tr v-for="program in filteredKandidat" :key="program.path">
        <td><router-link :to="program.path">{{ program.name }}</router-link></td>
      </tr>

</table>
</div>

<div class="table-column">
<table>
<tr><th>Masterprogram</th></tr>

<tr v-for="program in filteredMaster" :key="program.path">
        <td><router-link :to="program.path">{{ program.name }}</router-link></td>
      </tr>

</table>

</div>
</div>


</template>

<script>
import ResponsiveNav from '@/components/ResponsiveNav.vue';
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'StartView',
  components: {
    ResponsiveNav
  },
  data: function () {
    return {
      uiLabels: {},
      newPollId: "",
      lang: localStorage.getItem( "lang") || "en",
      hideNav: true,

  searchQuery: "",

      ingenjorsprogram: [
        { name: "Civilingenjörsprogrammet i elektroteknik", path: "/program/TEL2Y" },
        { name: "Civilingenjörsprogrammet i energisystem", path: "/program/TES2Y" },
        { name: "Civilingenjörsprogrammet i industriell ekonomi", path: "/program/TIE2Y" },
        { name: "Civilingenjörsprogrammet i informationsteknologi", path: "/program/TIT2Y" },
        { name: "Civilingenjörsprogrammet i kemiteknik", path: "/program/TKT2Y" },
        { name: "Civilingenjörsprogrammet i miljö- och vattenteknik", path: "/program/TMV2Y" },
        { name: "Civilingenjörsprogrammet i molekylär bioteknik", path: "/program/TMB2Y" },
        { name: "Civilingenjörsprogrammet i system i teknik och samhälle", path: "/program/TST2Y" },
        { name: "Civilingenjörsprogrammet i teknisk fysik", path: "/program/TTF2Y" },
        { name: "Civilingenjörsprogrammet i teknisk fysik med materialvetenskap", path: "/program/TTM2Y" },
        { name: "Civilingenjörsprogrammet i teknisk matematik", path: "/program/teknisk-matematik" },
        { name: "Högskoleingenjörsprogrammet i byggteknik", path: "/program/TBY1Y" },
        { name: "Högskoleingenjörsprogrammet i elektroteknik", path: "/program/TEL1Y" },
        { name: "Högskoleingenjörsprogrammet i maskinteknik", path: "/program/TMA1Y" },
        { name: "Högskoleingenjörsprogrammet i medicinsk teknik", path: "/program/TME1Y" },
        { name: "Landskapsingenjörsprogrammet – Uppsala", path: "/program/landskapsingenjor" }
      ],

      kandidatprogram: [
        { name: "Kandidatprogram i biologi/molekylärbiologi", path: "/program/TBM1K" },
        { name: "Kandidatprogram i datavetenskap", path: "/program/TDV1K" },
        { name: "Kandidatprogram i energiomställning", path: "/program/TEO1K" },
        { name: "Kandidatprogram i fysik", path: "/program/TFY1K" },
        { name: "Kandidatprogram i geovetenskap", path: "/program/TGE1K" },
        { name: "Kandidatprogram i kemi", path: "/program/TKE1K" },
        { name: "Kandidatprogram i ledarskap", path: "/program/TKV1K" },
        { name: "Kandidatprogram i matematik", path: "/program/TMA1K" }
      ],

      masterprogram: [
        { name: "Masterprogram i analytisk kemi", path: "/program/TAK2M" },
        { name: "Masterprogram i batteriteknik och energilagring", path: "/program/TBT2M" },
        { name: "Masterprogram i bildanalys och maskininlärning", path: "/program/TDA2M_BIMA" },
        { name: "Masterprogram i bioinformatik", path: "/program/TBK2M" },
        { name: "Masterprogram i biologi", path: "/program/TBI2M" },
        { name: "Masterprogram i dataanalys", path: "/program/TDA2M" },
        { name: "Masterprogram i datavetenskap", path: "/program/TDV2M" },
        { name: "Masterprogram i elektriska framdrivningssystem", path: "/program/TEF2M" },
        { name: "Masterprogram i evolutionsbiologi", path: "/program/TEB2M" },
        { name: "Masterprogram i fysik", path: "/program/TFY2M" },
        { name: "Masterprogram i förnybar elgenerering", path: "/program/TFE2M" },
        { name: "Masterprogram i geovetenskap", path: "/program/TGV2M" },
        { name: "Masterprogram i hållbar och innovativ hantering av naturresurser", path: "/program/THH2M" },
        { name: "Masterprogram i hållbar utveckling", path: "/program/THU2M" },
        { name: "Masterprogram i hållbar utveckling av kustområden", path: "/program/master-hallbar-utveckling-av-kustomraden" },
        { name: "Masterprogram i inbyggda system", path: "/program/TIS2M" },
        { name: "Masterprogram i industriell ledning och innovation", path: "/program/TIL2M" },
        { name: "Masterprogram i kemi", path: "/program/TKE2M" },
        { name: "Masterprogram i kvantteknologi", path: "/program/TKT2M" },
        { name: "Masterprogram i matematik", path: "/program/TMA2M" },
        { name: "Masterprogram i materialvetenskap", path: "/program/TMV2M" },
        { name: "Masterprogram i paleobiologi", path: "/program/TPA2M" },
        { name: "Masterprogram i tillämpad beräkningsvetenskap", path: "/program/master-tillampad-berakningsvetenskap" },
        { name: "Magisterprogram i vindkraftsprojektering", path: "/program/TVP2N" }
      ]
    }
  },

computed: {
  searchResults() {
    const sokord = this.searchQuery.toLowerCase();

    const allaAlternativ = [
      { name: "Valkompass", path: "/Valkompass" },
      { name: "Jämför program", path: "/jamfor" },
      ...this.ingenjorsprogram,
      ...this.kandidatprogram,
      ...this.masterprogram
    ];

    return allaAlternativ.filter(item => item.name.toLowerCase().includes(sokord));
  }
},

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
  },
  methods: {
    switchLanguage: function() {
      if (this.lang === "en") {
        this.lang = "sv"
      }
      else {
        this.lang = "en"
      }
      localStorage.setItem( "lang", this.lang );
      socket.emit( "getUILabels", this.lang );
    },
    toggleNav: function () {
      this.hideNav = ! this.hideNav;
    }
  }
}



</script>



<style scoped>
  header {
    background-color: white;
    width: 100%;
    display: grid;
    grid-template-columns: 2em auto;
  }
  .logo {
    text-transform: uppercase;
    letter-spacing: 0.25em;
    font-size: 2.5rem;
    color: black;
    padding-top:0.2em;
  }
  .logo img {
    height:2.5rem;
    vertical-align: bottom;
    margin-right: 0.5rem; 
  }
  .hamburger {
    color:white;
    width:1em;
    display: flex;
    align-items: center;
    justify-content: left;
    padding:0.5rem;
    top:0;
    left:0;
    height: 2rem;
    cursor: pointer;
    font-size: 1.5rem;
  }

@media screen and (max-width:50em) {
  .logo {
    font-size: 5vw;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hamburger::before {
    content: "☰";
  }
  .close::before {
    content: "✕";
  }
  .hide {
    left:-12em;
  }
}

.tables-container {
  display: flex;
grid-template-columns: repeat(3, 1fr);
  gap: 10px;                      /* Luft mellan tabellerna */
  max-width: 1000px;              /* Så de inte blir för utspridda */
  margin: 30px auto;              /* Centrerar hela paketet på sidan */
  text-align: left;
  max-width: 80%;

}

.table-column {
  flex: 1;
  text-align: left;        /* Vänsterställer texten snyggt i varje kolumn */
  border: 3px solid #990000;     /* Själva ramen (byt #ccc mot t.ex. #990000 för UU-röd) */
  padding: 20px;              /* Luft mellan ramen och texten */
  background-color: white;  /* Svag bakgrundsfärg så rutan lyfts fram */
}

h1, h3, th, td {
  color: #990000;
}


#games {
  background-color: #990000;
  width: 100%;
  padding: 40px 0;        
  margin-top: 60px;
}

.wrapper {
display: grid;
grid-template-columns: repeat(2, 1fr);
width: 100%
}
.wrapper > div {
  display: flex;
  flex-direction: column;
  align-items: center;       /* Centrerar rubrik, bild och text i varje kolumn */
  text-align: center;
  padding: 0 20px;           /* Luft på sidorna inuti varje fjärdedel så texten inte krockar */
  box-sizing: border-box;
}

.wrapper img {
  width: 160px;              /* Exakt samma storlek på alla 4 bildrutor */
  height: 160px;
  object-fit: contain;       /* Håller proportionerna utan att klippa bort delar av ikonerna */
  margin: 15px 0;            /* Lika mycket luft över och under varje bild */
}

.wrapper h2, .wrapper p {
  margin: 0;
}

.game-link {
  box-sizing: border-box;
  text-decoration: none; /* Tar bort understrykningen */
  color: inherit;        /* Behåller din vanliga textfärg */
  cursor: pointer;
}

.game-link:hover {
  opacity: 0.75;         /* Liten visuell effekt när man håller musen över */

}

.program-link {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.program-link:hover {
  opacity: 0.75
}

:deep(nav) {
  display: flex;
  align-items: center;
  padding: 0.3em 1em;
}

.search {
margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.4em;
  color: white;
  }

  .search-box {
  position: relative;
}

.dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 300px;
  background: white;
  list-style: none;
  padding: 0;
  margin: 0;
  z-index: 100;
}

.dropdown li a {
  display: block;
  padding: 8px;
  color: black;
  text-decoration: none;
}

</style>
