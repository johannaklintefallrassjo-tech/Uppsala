<template> */detta är StartView.vue*/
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
      <label class="search" style="color: white; margin-right: 1em;">
   <img src="/img/search.webp" style="width:20px;height:20px">
    Search: 
    <input type="text" v-model="newPollId">
  </label>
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

            <router-link to="/jamfoer" class="game-link">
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

<tr><td><router-link to="/civilingenjor-elektroteknik" class="program-link">Civilingenjörsprogrammet i elektroteknik</router-link></td></tr>
    <tr><td><router-link to="/energisystem" class="program-link">Civilingenjörsprogrammet i energisystem</router-link></td></tr>
    <tr><td><router-link to="/industriell-ekonomi" class="program-link">Civilingenjörsprogrammet i industriell ekonomi</router-link></td></tr>
    <tr><td><router-link to="/informationsteknologi" class="program-link">Civilingenjörsprogrammet i informationsteknologi</router-link></td></tr>
    <tr><td><router-link to="/kemiteknik" class="program-link">Civilingenjörsprogrammet i kemiteknik</router-link></td></tr>
    <tr><td><router-link to="/miljo-och-vattenteknik" class="program-link">Civilingenjörsprogrammet i miljö- och vattenteknik</router-link></td></tr>
    <tr><td><router-link to="/molekylar-bioteknik" class="program-link">Civilingenjörsprogrammet i molekylär bioteknik</router-link></td></tr>
    <tr><td><router-link to="/system-i-teknik-och-samhalle" class="program-link">Civilingenjörsprogrammet i system i teknik och samhälle</router-link></td></tr>
    <tr><td><router-link to="/teknisk-fysik" class="program-link">Civilingenjörsprogrammet i teknisk fysik</router-link></td></tr>
    <tr><td><router-link to="/teknisk-fysik-materialvetenskap" class="program-link">Civilingenjörsprogrammet i teknisk fysik med materialvetenskap</router-link></td></tr>
    <tr><td><router-link to="/teknisk-matematik" class="program-link">Civilingenjörsprogrammet i teknisk matematik</router-link></td></tr>
    <tr><td><router-link to="/byggteknik" class="program-link">Högskoleingenjörsprogrammet i byggteknik</router-link></td></tr>
    <tr><td><router-link to="/hogskoleingenjor-elektroteknik" class="program-link">Högskoleingenjörsprogrammet i elektroteknik</router-link></td></tr>
    <tr><td><router-link to="/maskinteknik" class="program-link">Högskoleingenjörsprogrammet i maskinteknik</router-link></td></tr>
    <tr><td><router-link to="/medicinsk-teknik" class="program-link">Högskoleingenjörsprogrammet i medicinsk teknik</router-link></td></tr>
    <tr><td><router-link to="/landskapsingenjor" class="program-link">Landskapsingenjörsprogrammet – Uppsala</router-link></td></tr>
</table>
</div>
 
  <div class="table-column">

<table>
<tr><th>Kandidatprogram</th></tr>

<tr><td><router-link to="/biologi-molekylarbiologi" class="program-link">Kandidatprogram i biologi/molekylärbiologi</router-link></td></tr>
<tr><td><router-link to="/datavetenskap" class="program-link">Kandidatprogram i datavetenskap</router-link></td></tr>
<tr><td><router-link to="/energiomstallning" class="program-link">Kandidatprogram i energiomställning</router-link></td></tr>
<tr><td><router-link to="/fysik" class="program-link">Kandidatprogram i fysik</router-link></td></tr>
<tr><td><router-link to="/geovetenskap" class="program-link">Kandidatprogram i geovetenskap</router-link></td></tr>
<tr><td><router-link to="/kemi" class="program-link">Kandidatprogram i kemi</router-link></td></tr>
<tr><td><router-link to="/ledarskap" class="program-link">Kandidatprogram i ledarskap</router-link></td></tr>
<tr><td><router-link to="/matematik" class="program-link">Kandidatprogram i matematik</router-link></td></tr>

</table>
</div>

<div class="table-column">
<table>
<tr><th>Masterprogram</th></tr>

<tr><td><router-link to="/master-analytisk-kemi" class="program-link">Masterprogram i analytisk kemi</router-link></td></tr>
<tr><td><router-link to="/master-batteriteknik-och-energilagring" class="program-link">Masterprogram i batteriteknik och energilagring</router-link></td></tr>
<tr><td><router-link to="/master-bildanalys-och-maskininlarning" class="program-link">Masterprogram i bildanalys och maskininlärning</router-link></td></tr>
<tr><td><router-link to="/master-bioinformatik" class="program-link">Masterprogram i bioinformatik</router-link></td></tr>
<tr><td><router-link to="/master-biologi" class="program-link">Masterprogram i biologi</router-link></td></tr>
<tr><td><router-link to="/master-dataanalys" class="program-link">Masterprogram i dataanalys</router-link></td></tr>
<tr><td><router-link to="/master-datavetenskap" class="program-link">Masterprogram i datavetenskap</router-link></td></tr>
<tr><td><router-link to="/master-elektriska-framdrivningssystem" class="program-link">Masterprogram i elektriska framdrivningssystem</router-link></td></tr>
<tr><td><router-link to="/master-evolutionsbiologi" class="program-link">Masterprogram i evolutionsbiologi</router-link></td></tr>
<tr><td><router-link to="/master-fysik" class="program-link">Masterprogram i fysik</router-link></td></tr>
<tr><td><router-link to="/master-fornybar-elgenerering" class="program-link">Masterprogram i förnybar elgenerering</router-link></td></tr>
<tr><td><router-link to="/master-geovetenskap" class="program-link">Masterprogram i geovetenskap</router-link></td></tr>
<tr><td><router-link to="/master-hallbar-och-innovativ-hantering-av-naturresurser" class="program-link">Masterprogram i hållbar och innovativ hantering av naturresurser</router-link></td></tr>
<tr><td><router-link to="/master-hallbar-utveckling" class="program-link">Masterprogram i hållbar utveckling</router-link></td></tr>
<tr><td><router-link to="/master-hallbar-utveckling-av-kustomraden" class="program-link">Masterprogram i hållbar utveckling av kustområden</router-link></td></tr>
<tr><td><router-link to="/master-inbyggda-system" class="program-link">Masterprogram i inbyggda system</router-link></td></tr>
<tr><td><router-link to="/master-industriell-ledning-och-innovation" class="program-link">Masterprogram i industriell ledning och innovation</router-link></td></tr>
<tr><td><router-link to="/master-kemi" class="program-link">Masterprogram i kemi</router-link></td></tr>
<tr><td><router-link to="/master-kvantteknologi" class="program-link">Masterprogram i kvantteknologi</router-link></td></tr>
<tr><td><router-link to="/master-matematik" class="program-link">Masterprogram i matematik</router-link></td></tr>
<tr><td><router-link to="/master-materialvetenskap" class="program-link">Masterprogram i materialvetenskap</router-link></td></tr>
<tr><td><router-link to="/master-paleobiologi" class="program-link">Masterprogram i paleobiologi</router-link></td></tr>
<tr><td><router-link to="/master-tillampad-berakningsvetenskap" class="program-link">Masterprogram i tillämpad beräkningsvetenskap</router-link></td></tr>
<tr><td><router-link to="/magister-vindkraftsprojektering" class="program-link">Magisterprogram i vindkraftsprojektering</router-link></td></tr>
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
      hideNav: true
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
