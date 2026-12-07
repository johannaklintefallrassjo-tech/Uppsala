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
    <button v-on:click="switchLanguage">
      {{ uiLabels.changeLanguage }}
    </button>
    <router-link to="/create/">
      {{ uiLabels.createPoll }}
    </router-link>
    <a href="">
      {{ uiLabels.about }}
    </a>
    <a href="">FAQ</a>
  </ResponsiveNav>
  <h1>{{ uiLabels["sales-pitch"] }}</h1>
  <h2>{{ uiLabels.subHeading }}</h2>
  <label>
    Search: 
    <input type="text" v-model="newPollId">
  </label>
  <router-link v-bind:to="'/lobby/' + newPollId">
    {{ uiLabels.participatePoll }}
  </router-link>

<p> 
Välkommen till Teknisk-Naturvetenskapliga Fakulteten vid Uppsala Universitet! Inom denna fakultet inkluderas alla ingenjörer och tekniska kandidat- och masterprogram. Nedan hittar du alla program som inkluderas av denna fakultet.
</p>


<section id="games">
<div class="wrapper">

            <router-link to="/Valkompass" class="game-link">
            <h2>Valkompass</h2>
            <img src="/img/kompass.png" style="width:200px;height:200px">
            <p>Svara på frågor för att ta reda på vilken program som passar dig bäst!</p>
            </router-link>

            <router-link to="/flyttladan" class="game-link">
            <h2>Flyttlådan</h2>
            <img src="/img/box.png" style="width:200px;height:200px">
            <p>Klicka på dina favoritämnen för att paras ihop med ditt framtida program</p>
            </router-link>
            

            <router-link to="/skroll" class="game-link">
            <h2>Skrolla</h2>
            <img src="/img/skroll.png" style="width:200px;height:200px">
            <p>Skrolla bland videos för att veta mer om programmen</p>
            </router-link>

            <router-link to="/jamfor" class="game-link">
            <h2>Jämför program</h2>
            <img src="/img/scale.png" style="width:200px;height:200px">
            <p>Klicka på flera program samtidigt för att jämföra olika program</p>
            </router-link>
        </div>

        </section>

        <div class="tables-container">
<div class="table-column">

<table>
<tr><th>Ingenjörsprogram</th></tr>

<tr><td>Civilingenjörsprogrammet i elektroteknik</td></tr>
<tr><td>Civilingenjörsprogrammet i energisystem</td></tr>
<tr><td>Civilingenjörsprogrammet i industriell ekonomi</td></tr>
<tr><td>Civilingenjörsprogrammet i informationsteknologi</td></tr>
<tr><td>Civilingenjörsprogrammet i kemiteknik</td></tr>
<tr><td>Civilingenjörsprogrammet i miljö- och vattenteknik</td></tr>
<tr><td>Civilingenjörsprogrammet i molekylär bioteknik</td></tr>
<tr><td>Civilingenjörsprogrammet i system i teknik och samhälle</td></tr>
<tr><td>Civilingenjörsprogrammet i teknisk fysik</td></tr>
<tr><td>Civilingenjörsprogrammet i teknisk fysik med materialvetenskap</td></tr>
<tr><td>Civilingenjörsprogrammet i teknisk matematik</td></tr>
<tr><td>Högskoleingenjörsprogrammet i byggteknik</td></tr>
<tr><td>Högskoleingenjörsprogrammet i elektroteknik</td></tr>
<tr><td>Högskoleingenjörsprogrammet i maskinteknik</td></tr>
<tr><td>Högskoleingenjörsprogrammet i medicinsk teknik</td></tr>
<tr><td>Landskapsingenjörsprogrammet – Uppsala</td></tr>
</table>
</div>
 
  <div class="table-column">

<table>
<tr><th>Kandidatprogram</th></tr>

<tr><td>Kandidatprogram i biologi/molekylärbiologi</td></tr>
<tr><td>Kandidatprogram i datavetenskap</td></tr>
<tr><td>Kandidatprogram i energiomställning</td></tr>
<tr><td>Kandidatprogram i fysik</td></tr>
<tr><td>Kandidatprogram i geovetenskap</td></tr>
<tr><td>Kandidatprogram i kemi</td></tr>
<tr><td>Kandidatprogram i ledarskap</td></tr>
<tr><td>Kandidatprogram i matematik</td></tr>

</table>
</div>

<div class="table-column">
<table>
<tr><th>Masterprogram</th></tr>

<tr><td>Masterprogram i analytisk kemi</td></tr>
<tr><td>Masterprogram i batteriteknik och energilagring</td></tr>
<tr><td>Masterprogram i bildanalys och maskininlärning</td></tr>
<tr><td>Masterprogram i bioinformatik</td></tr>
<tr><td>Masterprogram i biologi</td></tr>
<tr><td>Masterprogram i dataanalys</td></tr>
<tr><td>Masterprogram i datavetenskap</td></tr>
<tr><td>Masterprogram i elektriska framdrivningssystem</td></tr>
<tr><td>Masterprogram i evolutionsbiologi</td></tr>
<tr><td>Masterprogram i fysik</td></tr>
<tr><td>Masterprogram i förnybar elgenerering</td></tr>
<tr><td>Masterprogram i geovetenskap</td></tr>
<tr><td>Masterprogram i hållbar och innovativ hantering av naturresurser</td></tr>
<tr><td>Masterprogram i hållbar utveckling</td></tr>
<tr><td>Masterprogram i hållbar utveckling av kustområden</td></tr>
<tr><td>Masterprogram i inbyggda system</td></tr>
<tr><td>Masterprogram i industriell ledning och innovation</td></tr>
<tr><td>Masterprogram i kemi</td></tr>
<tr><td>Masterprogram i kvantteknologi</td></tr>
<tr><td>Masterprogram i matematik</td></tr>
<tr><td>Masterprogram i materialvetenskap</td></tr>
<tr><td>Masterprogram i paleobiologi</td></tr>
<tr><td>Masterprogram i tillämpad beräkningsvetenskap</td></tr>
<tr><td>Magisterprogram i vindkraftsprojektering</td></tr>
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
grid-template-columns: repeat(4, 1fr);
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


</style>
