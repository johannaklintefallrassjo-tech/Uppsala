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

      <label class="search">
   <img src="/img/search.webp" style="width:20px;height:20px">
    Search: 
    <input type="text" v-model="searchQuery">
  </label>
  </ResponsiveNav>




<p> 
Välkommen till Teknisk-Naturvetenskapliga Fakulteten vid Uppsala Universitet! Inom teknisk-Naturvetenskapliga Fakulteten inkluderas alla ingenjörer och tekniska kandidat- och masterprogram. 
Vill du veta vad du ska studera? Testa vårt valkompass nedan där du kan besvara olika frågor för att hitta ditt optimala program. Annars kan du testa vår funktion där du kan jämföra olika program för att lära dig mer om skillnaden mellan våra unika program. 
</p>


<section id="games" v-if="showValkompass || showJamfor">
<div class="wrapper">

            <router-link v-if="showValkompass" to="/Valkompass" class="game-link">
            <h2>Valkompass</h2>
            <img src="/img/kompass.png" style="width:200px;height:200px">
            <p>Svara på frågor för att ta reda på vilken program som passar dig bäst!</p>
            </router-link>

            <router-link v-if="showJamfor" to="/jamfor" class="game-link">
            <h2>Jämför program</h2>
            <img src="/img/scale.png" style="width:200px;height:200px">
            <p>Klicka på flera program samtidigt för att jämföra olika program</p>
            </router-link>
        </div>

        </section>


<p>Nedan kan du se alla program</p>

        <div class="tables-container">
<div class="table-column" v-if="filteredIngenjor.length > 0">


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
        { name: "Civilingenjörsprogrammet i elektroteknik", path: "/civilingenjor-elektroteknik" },
        { name: "Civilingenjörsprogrammet i energisystem", path: "/energisystem" },
        { name: "Civilingenjörsprogrammet i industriell ekonomi", path: "/industriell-ekonomi" },
        { name: "Civilingenjörsprogrammet i informationsteknologi", path: "/informationsteknologi" },
        { name: "Civilingenjörsprogrammet i kemiteknik", path: "/kemiteknik" },
        { name: "Civilingenjörsprogrammet i miljö- och vattenteknik", path: "/miljo-och-vattenteknik" },
        { name: "Civilingenjörsprogrammet i molekylär bioteknik", path: "/molekylar-bioteknik" },
        { name: "Civilingenjörsprogrammet i system i teknik och samhälle", path: "/system-i-teknik-och-samhalle" },
        { name: "Civilingenjörsprogrammet i teknisk fysik", path: "/teknisk-fysik" },
        { name: "Civilingenjörsprogrammet i teknisk fysik med materialvetenskap", path: "/teknisk-fysik-materialvetenskap" },
        { name: "Civilingenjörsprogrammet i teknisk matematik", path: "/teknisk-matematik" },
        { name: "Högskoleingenjörsprogrammet i byggteknik", path: "/byggteknik" },
        { name: "Högskoleingenjörsprogrammet i elektroteknik", path: "/hogskoleingenjor-elektroteknik" },
        { name: "Högskoleingenjörsprogrammet i maskinteknik", path: "/maskinteknik" },
        { name: "Högskoleingenjörsprogrammet i medicinsk teknik", path: "/medicinsk-teknik" },
        { name: "Landskapsingenjörsprogrammet – Uppsala", path: "/landskapsingenjor" }
      ],

      kandidatprogram: [
        { name: "Kandidatprogram i biologi/molekylärbiologi", path: "/biologi-molekylarbiologi" },
        { name: "Kandidatprogram i datavetenskap", path: "/datavetenskap" },
        { name: "Kandidatprogram i energiomställning", path: "/energiomstallning" },
        { name: "Kandidatprogram i fysik", path: "/fysik" },
        { name: "Kandidatprogram i geovetenskap", path: "/geovetenskap" },
        { name: "Kandidatprogram i kemi", path: "/kemi" },
        { name: "Kandidatprogram i ledarskap", path: "/ledarskap" },
        { name: "Kandidatprogram i matematik", path: "/matematik" }
      ],

      masterprogram: [
        { name: "Masterprogram i analytisk kemi", path: "/master-analytisk-kemi" },
        { name: "Masterprogram i batteriteknik och energilagring", path: "/master-batteriteknik-och-energilagring" },
        { name: "Masterprogram i bildanalys och maskininlärning", path: "/master-bildanalys-och-maskininlarning" },
        { name: "Masterprogram i bioinformatik", path: "/master-bioinformatik" },
        { name: "Masterprogram i biologi", path: "/master-biologi" },
        { name: "Masterprogram i dataanalys", path: "/master-dataanalys" },
        { name: "Masterprogram i datavetenskap", path: "/master-datavetenskap" },
        { name: "Masterprogram i elektriska framdrivningssystem", path: "/master-elektriska-framdrivningssystem" },
        { name: "Masterprogram i evolutionsbiologi", path: "/master-evolutionsbiologi" },
        { name: "Masterprogram i fysik", path: "/master-fysik" },
        { name: "Masterprogram i förnybar elgenerering", path: "/master-fornybar-elgenerering" },
        { name: "Masterprogram i geovetenskap", path: "/master-geovetenskap" },
        { name: "Masterprogram i hållbar och innovativ hantering av naturresurser", path: "/master-hallbar-och-innovativ-hantering-av-naturresurser" },
        { name: "Masterprogram i hållbar utveckling", path: "/master-hallbar-utveckling" },
        { name: "Masterprogram i hållbar utveckling av kustområden", path: "/master-hallbar-utveckling-av-kustomraden" },
        { name: "Masterprogram i inbyggda system", path: "/master-inbyggda-system" },
        { name: "Masterprogram i industriell ledning och innovation", path: "/master-industriell-ledning-och-innovation" },
        { name: "Masterprogram i kemi", path: "/master-kemi" },
        { name: "Masterprogram i kvantteknologi", path: "/master-kvantteknologi" },
        { name: "Masterprogram i matematik", path: "/master-matematik" },
        { name: "Masterprogram i materialvetenskap", path: "/master-materialvetenskap" },
        { name: "Masterprogram i paleobiologi", path: "/master-paleobiologi" },
        { name: "Masterprogram i tillämpad beräkningsvetenskap", path: "/master-tillampad-berakningsvetenskap" },
        { name: "Magisterprogram i vindkraftsprojektering", path: "/magister-vindkraftsprojektering" }
      ]
    }
  },

computed: {
  cleanQuery() {
    return this.searchQuery.toLowerCase().trim();
  },
  showValkompass() {
    if (!this.cleanQuery) return true;
    const text = "valkompass svara på frågor för att ta reda på vilken program som passar dig bäst";
    return text.includes(this.cleanQuery);
  },
  showJamfor() {
    if (!this.cleanQuery) return true;
    const text = "jämför program klicka på flera program samtidigt för att jämföra olika program";
    return text.includes(this.cleanQuery);
  },
  filteredIngenjor() {
    return this.ingenjorsprogram.filter(p => p.name.toLowerCase().includes(this.cleanQuery));
  },
  filteredKandidat() {
    return this.kandidatprogram.filter(p => p.name.toLowerCase().includes(this.cleanQuery));
  },
  filteredMaster() {
    return this.masterprogram.filter(p => p.name.toLowerCase().includes(this.cleanQuery));
  },
  noResults() {
    return (
      !this.showValkompass &&
      !this.showJamfor &&
      this.filteredIngenjor.length === 0 &&
      this.filteredKandidat.length === 0 &&
      this.filteredMaster.length === 0
    );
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

</style>
