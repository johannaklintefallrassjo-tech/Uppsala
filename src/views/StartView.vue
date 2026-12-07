<template>
  <header>
    <div v-bind:class="['hamburger', {'close': !hideNav}]" 
         v-on:click="toggleNav">
    </div>
    <div class="logo">
      <img src="/img/Uppsala_logo.png" style="width:200px;height:200px">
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
  <img src="/img/search.webp" style="width:20px;height:20px">
  <input type="text" v-model="searchQuery" placeholder="Sök...">
  <ul v-if="searchQuery !== ''" class="dropdown">
    <li v-for="item in searchResults" :key="item.path">
      <router-link :to="item.path">{{ item.name }}</router-link>
    </li>
  </ul>
</div>

  </ResponsiveNav>




<p class="intro-text" style="font-family: Georgia"> 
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


<p class="intro-text" style="font-family: Georgia">Nedan kan du se alla program</p>

        <div class="tables-container">
<div class="table-column">


<table>
<tr>
<th v-on:click="showIngenjor = !showIngenjor" class="clickable-header">
          Ingenjörsprogram {{ showIngenjor ? '▲' : '▼' }}
        </th>
</tr>

<tbody v-if="showIngenjor">
        <tr v-for="program in ingenjorsprogram" :key="program.path">
          <td><router-link :to="program.path">{{ program.name }}</router-link></td>
        </tr>
      </tbody>
    </table>
  </div>
 
  <div class="table-column">

<table>
<tr>
        <th v-on:click="showKandidat = !showKandidat" class="clickable-header">
          Kandidatprogram {{ showKandidat ? '▲' : '▼' }}
        </th>
      </tr>
      <tbody v-if="showKandidat">
        <tr v-for="program in kandidatprogram" :key="program.path">
          <td><router-link :to="program.path">{{ program.name }}</router-link></td>
        </tr>
      </tbody>
    </table>
  </div>

<div class="table-column">
<table>
      <tr>
        <th v-on:click="showMaster = !showMaster" class="clickable-header">
          Masterprogram {{ showMaster ? '▲' : '▼' }}
        </th>
      </tr>
      <tbody v-if="showMaster">
        <tr v-for="program in masterprogram" :key="program.path">
          <td><router-link :to="program.path">{{ program.name }}</router-link></td>
        </tr>
      </tbody>
    </table>
  </div>
</div>


<footer style="padding:100px"> hej </footer>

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

  showIngenjor: false,
showKandidat: false,
showMaster: false,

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

  }
  .logo {
    background-image: 
    linear-gradient(rgba(255, 255, 255, 0.71), rgba(255, 255, 255, 0.65)),
    url("/img/uppsala.jpg");
    background-size: cover;
  background-position: center;
  padding: 180px 200px;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.25em;
    font-size: 2.5rem;
    color: black;
  }

  
  .logo img {
    height:2.5rem;
    vertical-align: bottom;
    margin-right: 0.5rem; 
  }
  .hamburger {
    display: none;
    color:#990000;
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
  padding: 30px;

}

.table-column {
  flex: 1;
  text-align: left;        /* Vänsterställer texten snyggt i varje kolumn */
  border: 3px solid #990000;     /* Själva ramen (byt #ccc mot t.ex. #990000 för UU-röd) */
  padding: 30px;              /* Luft mellan ramen och texten */
  background-color: white;  /* Svag bakgrundsfärg så rutan lyfts fram */
    padding: 30px;

}

h1, h3, th, td {
  color: #990000;
    padding: 10px;

}

.intro-text {
  padding: 100px;
  
}


#games {
  background-color: transparent;
  padding: 20px 0;        
}

.wrapper {
display: grid;
grid-template-columns: repeat(2, 500px);
justify-content: center;
gap: 30px;

}

.wrapper > a {
  display: flex;
  flex-direction: column;
  align-items: center;       /* Centrerar rubrik, bild och text i varje kolumn */
  justify-content: center;
  text-align: center;
  padding: 20px;           /* Luft på sidorna inuti varje fjärdedel så texten inte krockar */
  box-sizing: border-box;
  background-color: #990000;
  aspect-ratio: 1 / 1;
  border-radius: 70px;

}

.wrapper img {
  width: 300px;              /* Exakt samma storlek på alla 4 bildrutor */
  height: 300px;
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
  display: flex;
  align-items: center;
  align-self: center;
  gap: 8px;
}

.dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 300px;
  background: white;
  list-style: none;
  padding: 0;
  margin: 4px 0 0 0;
  z-index: 100;
}

.dropdown li a {
  display: block;
  padding: 8px;
  color: black;
  text-decoration: none;
}

.tables-container {
  align-items: flex-start;
}

.clickable-header {
  cursor: pointer;
  user-select: none;
}

.table-column td a {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.table-column td a:hover {
  opacity: 0.75;
}

</style>
