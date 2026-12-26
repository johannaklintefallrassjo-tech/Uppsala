<template>

<div class="start-page">
  <header>
    <div class="hero-inner">
    <div class="hero-eyebrow">
      <img src="/img/Uppsala-logo.png" alt="Uppsala universitet" class="hero-seal">
      <span>{{ t.university }}</span>
    </div>

    <h1 class="hero-title">{{ t.faculty }}</h1>

    <p class="hero-subtitle">
      {{ language === 'sv'
        ? 'Utforska utbildningar, forskning och stipendier'
        : 'Explore programmes, research and scholarships' }}
    </p>

    <div class="hero-actions">
      <router-link to="/Valkompass" class="btn-primary">
        {{ language === 'sv' ? 'Hitta ditt program' : 'Find your programme' }}
      </router-link>
      <a href="#games" class="btn-secondary">
        {{ language === 'sv' ? 'Utforska mer' : 'Explore more' }}
      </a>
    </div>
  </div>

  <video
    ref="pendulum"
    class="banner-video"
    src="/img/Guldpendel-transparent.webm"
    autoplay
    muted
    loop
    playsinline>
  </video>

  </header>

  <div class="toolbar">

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
    <li v-for="item in searchResults" :key="item.path">
      <router-link :to="item.path">{{ item.name }}</router-link>
    </li>
  </ul>
</div>

</div>






    <p class="intro-text welcome-text">{{ t.welcomeText }}</p>


    <section id="games">
      <div class="games-layout">

        <div class="games-heading">
          <span class="games-eyebrow">
            {{ language === 'sv' ? 'DIN FRAMTID' : 'YOUR FUTURE' }}
          </span>
          <h2>
            {{ language === 'sv' ? 'Hitta din egen väg.' : 'Find your own path' }}
          </h2>
        </div>

        <div class="games-grid">
          <!-- Valkompass -->
           <div class="game-block left-block">
            <router-link
              to="/Valkompass"
              :class="['game-link','compass-card', {'card-small': compareFocus, 'card-large': !compareFocus}

              ]"
            >
              <h2>{{ t.valkompass }}</h2>
              <div class="figure-compass">
                <div class="compass-needle"></div>
              </div>
              
              <span class="game-arrow">↗</span>                     
            </router-link>

            <div class="game-info">
               <h3>
                {{t.valkompass_h2}}
              </h3>
              <p>
                {{t.valkompass_p}}
            </p>
            </div>
           </div>

           <!-- Jämför program -->
           <div class="game-block right-block">
            <div class="right-text">
              <h3>
                {{t.jamfor_h2}}
              </h3>
              <p>
                {{t.jamfor_p}}
              </p>
            </div>

            <router-link
              to="/jamfor"
              :class="[
                'game-link',
                'compare-card',
                { 'card-large': compareFocus, 'card-small': !compareFocus }
              ]"
            >
              <img src="/img/vag.webp" alt="Jämför program">
              <h2>{{ t.jamfor }}</h2>
              <span class="game-arrow">↗</span>
            </router-link>
           </div>
        </div>

      </div>
      
              

    </section>


    <p class="intro-text" style="font-family: 'Libre Caslon Display', serif;">{{t.alla_program}}</p>

          <div class="tables-container">
    <div class="table-column">


  <table>
  <tr>
  <th v-on:click="showIngenjor = !showIngenjor" class="clickable-header">
            {{t.ingenjörsprogram}} {{ showIngenjor ? '▲' : '▼' }}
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
            {{t.Kandidatprogram}} {{ showKandidat ? '▲' : '▼' }}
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
            {{t.Masterprogram}} {{ showMaster ? '▲' : '▼' }}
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


<section class="video-section">
 <video
        class="video_down"
        src="/img/video.mov"
        controls
        playsinline>
      </video>
</section>
</div>

<footer>
<div class="footer">

<div>
<h2>{{t.kontakt}}</h2>
<button type="submit">uppsala@universitet.com</button>
<button type="submit">0701234567</button>
</div>

<div>
<h2>{{t.besok}}</h2>
 <button type="submit">Polacksbacken 18 </button>
  <button type="submit">{{t.wifi}} </button>

 </div>

<div>
<h2>{{t.genvag}}</h2>
 <button type="submit">{{t.ledigajobb}} </button>

 </div>

                        </div>
         </footer>


</template>


<script>

import { ref, computed } from 'vue'
import translations from '@/data/translations.json'

import io from 'socket.io-client';
const socket = io("localhost:3000");


export default {
  name: 'StartView',
  data: function () {
    return {
      language: 'sv',
      uiLabels: {},
      newPollId: "",
      lang: localStorage.getItem( "lang") || "en",
      hideNav: true,
      compareFocus: false,
      searchQuery: "",
      showIngenjor: false,
      showKandidat: false,
      showMaster: false,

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
  t() {
      return translations[this.language]
    },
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

  mounted() {
    window.addEventListener('scroll', this.handleScroll)
    this.handleScroll()
    this.trackPendulum()
  },

  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
    this.stopTrackingPendulum()
  },
  methods: {

    trackPendulum() {
      const video = this.$refs.pendulum

      const useVideoFrames = 
        typeof video.requestVideoFrameCallback === 'function'
      
        let frameId

        const update = (_, frame) => {
          const time = frame?.mediaTime ?? video.currentTime

          const phase = 2 * Math.PI * time / (video.duration || 8)
          const swing = Math.cos(phase)

          const x = swing * (0.445 - 0.02 * swing * swing)
          const y = 0.11 * (1 - swing * swing)

          video.style.setProperty('--pan-x', x)
          video.style.setProperty('--pan-y', y)

          frameId = useVideoFrames
            ? video.requestVideoFrameCallback(update)
            : window.requestAnimationFrame(update)
        }

        update()

        this.stopTrackingPendulum = () => {
          if (useVideoFrames) {
            video.cancelVideoFrameCallback(frameId)

          } else {
            window.cancelAnimationFrame(frameId)
          }
        }
    }, 

    handleScroll() {
      const gamesSection = document.getElementById('games')

      if (!gamesSection) return

      const rect = gamesSection.getBoundingClientRect()

      if (rect.top < -150) {
        this.compareFocus = true
      } else {
        this.compareFocus = false
      }
    },

    toggleLanguage() {
      this.language = this.language === 'sv' ? 'en' : 'sv'
    },
    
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


<style>

@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&display=swap');

</style>

<style scoped>


  .main-content {
    background-size: cover;
    background-position: center;
    background-attachment: scroll;
    background-repeat: no-repeat;
    display: flow-root;
  }

  .start-page {
    position: relative;
    background-repeat: no-repeat;
    min-height: 100vh;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    overflow-x: clip;
  }

  .start-page > header {
    background-color: #1F3A33;
    width: 100%;
       background-image:
      url("/img/angstrom-2.jpg");

    background-size: cover;
    background-position: center;
        background-attachment: scroll;


    --pendulum-gap: 12px;
    --pendulum-zoom: 1.15;
    --extra: clamp(0px, max(100vw, 1440px - 55vw) * var(--pendulum-zoom) - 100vw, 300vw);

    overflow: hidden;
    position: relative;
    z-index: 1;
    padding-top: clamp(70px, 10vw, 150px);
    padding-bottom: calc(var(--pendulum-gap) + 28% + var(--extra) * 0.225 + 12px);

  }

.start-page > header::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(31, 58, 51, 0.85) 0%, rgba(31, 58, 51, 0.45) 45%, rgba(31, 58, 51, 0.15) 100%),
    linear-gradient(180deg, rgba(31, 58, 51, 0.55) 0%, rgba(31, 58, 51, 0.05) 45%, #1F3A33 100%);
  pointer-events: none;
  z-index: 0;
}

  .hero-inner {
  position: relative;
  z-index: 2;
  width: min(1200px, 92%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.hero-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(20px, 1.5vw, 23px);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #DCE5D8;
}

.hero-seal {
  width: clamp(32px, 3vw, 44px);
  height: auto;
  flex-shrink: 0;
}

.hero-title {
  margin: 0;
  padding: 0;
  max-width: 15ch;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(38px, 5vw, 72px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: 0.01em;
  color: #F7F3EB;
}

.hero-subtitle {
  margin: 20px 0 32px;
  max-width: 44ch;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(15px, 1.3vw, 19px);
  line-height: 1.5;
  color: #9AB099;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-radius: 6px;
  font-family: 'DM Sans', sans-serif;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.btn-primary {
  background-color: #F7F3EB;
  color: #1F3A33;
}

.btn-secondary {
  background-color: rgba(31, 58, 51, 0.4);
  color: #F7F3EB;
  border: 1px solid #9AB099;
}

.btn-primary:hover,
.btn-secondary:hover {
  transform: translateY(-2px);
}


  .banner-video {
    position: absolute;
    
    top: calc(100% + var(--pendulum-gap) - 800px);
    left: 78%;

    
    width: calc(100% + var(--extra));
    max-width: none;
    height: auto;
    aspect-ratio: 16 / 9;
transform-origin: center top;
    transform: translate(
      calc(-50% + var(--extra) * var(--pan-x, 0.425)),
      calc(-32.6% - (4vw + var(--extra) * var(--pan-y, 0)))
    ) scale(1);

    pointer-events: none;
    z-index: -2;

    mix-blend-mode: screen;
      filter: contrast(1.3) brightness(1.25) saturate(1.8);

  }

  .logo::before {
    content: "";
    position: absolute;
    inset: 0;
    background-color: rgba(253, 253, 253, 0);
    z-index: -1;
  }

@media screen and (max-width:50em) {
  .logo {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  }
  .close::before {
    content: "✕";
  }
  .hide {
    left:-12em;
  }

.tables-container {
  display: flex;
  gap: clamp(5px, 1vw,10px);                      /* Luft mellan tabellerna */
  width: 80%;              /* Så de inte blir för utspridda */
  margin: 0 auto 20px;              /* Centrerar hela paketet på sidan */
  text-align: left;
  padding: clamp(10px, 2vw, 30px);
  padding-bottom: 200px;
  box-sizing: border-box;

}

.table-column {
  min-width: 0;
  overflow-wrap: anywhere;
  flex: 1;
  font-family: 'DM Sans', sans-serif;
  text-align: left;        /* Vänsterställer texten snyggt i varje kolumn */
  background-color: #9AB099;  /* Svag bakgrundsfärg så rutan lyfts fram */
  padding: clamp(5px, 0.6vw, 8px)
           clamp(8px, 1vw, 16px);
  border-radius: 10px;
  font-size: clamp(12px, 1.1vw, 16px);
}

h1, h3, th, td {
  color: #1F3A33;
    padding: 10px;

}

.intro-text {
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(18px, 1.8vw, 27px);
  padding: clamp(15px, 2vw, 30px) clamp(25px, 5vw, 80px);
  margin: 0;
  color: #9AB099
  
}

.welcome-text {
  padding: clamp(35px, 10vw, 150px);
  padding-top: 0px;
  margin: 0;
}

#games {
  background-color: transparent;
  padding: clamp(40px, 6vw, 90px) 0;
  padding-top: clamp(20px, 3vw, 45px);
}

.games-layout {
  width: min(1200px, 92%);
  margin: 0 auto;
}

/* Rubriken ovanför knapparna */
.games-heading {
  margin-bottom: clamp(15px, 2vw, 30px);
  color: #9AB099;
}

.games-heading h2 {
  margin: 0;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(26px, 4vw, 52px);
  font-weight: 400;
  color: #9AB099;
}

.games-eyebrow {
  display: inline-block;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  letter-spacing: 0.2em;
  color: #9AB099;
  margin-bottom: 10px;
}

/* Placering av de två knapparna */
.games-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(20px, 5vw, 80px);
  align-items: start;
}

.game-block {
  min-width: 0;
  display: flex;
}

.left-block {
  flex-direction: row;
  align-items: center;
  gap: clamp(20px, 4vw, 65px);
}

.right-block {
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: clamp(20px, 4vw, 65px);
  padding-top: clamp(50px, 8vw, 150px);
}

/* Grundläggande utseende för båda knapparna */
.game-link {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;

  max-width: 48%;
  flex-shrink: 0;
  box-sizing: border-box;
  text-decoration: none;
  color: #1F3A33;
  border-radius: 6px;
  padding: clamp(18px, 2.3vw, 32px);

  transition:
    transform 0.9s ease-in-out,
    width var(--width-transition, 0.45s ease),
    min-height 0.9s ease-in-out,
    background-position 0.9s ease-in-out,
    box-shadow 0.45s ease;
}

/* Knapparnas färger */
.compass-card {
  --width-transition: 0.9s ease-in-out;

  background-image: url("/img/robot.webp");
  background-size: 110% auto;
  background-position: 15% center;
  background-repeat: no-repeat;
  scale: -1 1;

  justify-content: flex-start;
  align-items: flex-start;

  padding: 2px clamp(12px, 2.5vw, 22px) 12px;
}

.compass-card.card-large {
  background-position: 0% center;
}

.compass-card h2, .compass-card .figure-compass {
  color:#1F3A33;
  scale: -1 1;
}

.compare-card {
  --width-transition: 0.9s ease-in-out;

  background-image: url("/img/gröna_thinker.png");
  background-color: black;
  background-size: 60% auto;
  background-position: 95% clamp(12px, 30%, 24px);
  background-repeat: no-repeat;
}

.compare-card h2 {
  color: #DCE5D8
}

/* Den stora knappen */
.card-large {
  width: clamp(300px, 42vw, 600px);
  min-height: clamp(230px, 32vw, 420px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
}

/* Den lilla knappen */
.card-small {
  width: clamp(240px, 32vw, 440px);
  min-height: clamp(180px, 24vw, 300px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}

/* Rubriker inuti knapparna */
.game-link h2 {
  margin: 16px 0 0;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(35px, 4vw, 60px);
  font-weight: 400;
  
}

/* Informationstext under valkompassen */
.game-info h3 {
  margin: 0 0 8px;
  padding: 0;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(20px, 2.2vw, 30px);
  font-weight: 400;
  line-height: 1.6;
  color: #F7F3EB;
}

.game-info p {
  margin: 0 0 18px;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(14px, 1.2vw, 18px);
  color: #9AB099;
}

/* Informationstext ovanför jämför program */
.right-text h3 {
  margin: 0 0 8px;
  padding: 0;
  font-family: 'Libre Caslon Display', serif;
  font-size: clamp(20px, 2.2vw, 30px);
  font-weight: 400;
  color: #F7F3EB;
}

.right-text p {
  margin: 0 0 18px;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(14px, 1.2vw, 18px);
  color: #9AB099;
}

/* Pilarna */
.game-arrow {
  position: absolute;
  top: 16px;
  right: 18px;
  font-size: clamp(20px, 2vw, 28px);
  color: #1F3A33;
}

/* Bilden för jämför program */
.game-link img {
  width: clamp(52px, 7vw, 95px);
  max-width: 100%;
  height: auto;
  object-fit: contain;
  filter: brightness(3)
}

.game-link:hover {
  transform: translateY(-4px);
}


/* Mobilanpassning */
@media screen and (max-width: 700px) {
  .game-block {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .right-block {
    flex-direction: column-reverse;
    padding-top: 0;
  }

  .game-link {
    width: 100%;
    max-width: 100%;
    min-height: 185px;
    aspect-ratio: 3 / 2;
  }

  .game-link h2 {
    font-size: clamp(22px, 7vw, 36px);
  }

  .compare-card h2 {
    max-width: 50%;
  }

  .compass-card {
    justify-content: flex-end;
    background-size: cover;
  }
}

/* Respektera användarens animationsinställningar */
@media (prefers-reduced-motion: reduce) {
  .game-link {
    transition: none;
  }
}

.toolbar {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;

  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  padding: clamp(14px, 2vw, 24px) clamp(18px, 4vw, 48px);
  background-color: transparent;
  width: 100%;
  box-sizing: border-box;

    background: rgba(20, 40, 35, 0.65);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(154, 176, 153, 0.22);
}

.language-flag {
   position: relative;
  top: 24px;
  left: 30px;
  z-index: 9999;
  width: 90px;
  height: 63px;
  padding: 10px;
  box-sizing: content-box;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.search {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.4em;
  color: #1F3A33;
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
  
  border: 1.5px solid #9AB099;
  border-radius: 10px;
  padding: clamp(5px, 1vw ,10px)
           clamp(8px, 1.3vw, 20px);

  background-color: rgba(31, 58, 51, 0.55);
  backdrop-filter: blur(6px);

}

.search-box input{
  width: 100%;
  min-width: 0;
  font-size: clamp(12px, 1.2vw, 16px);
  background-color: transparent;
  border: none;
  outline: none;
  color: #F7F3EB
}

.search-box input::placeholder {
  color: #9AB099;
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

.tables-container {
  align-items: flex-start;
}

.clickable-header {
  cursor: pointer;
  user-select: none;
  color: #1F3A33;
}

.clickable-header:hover {
  text-decoration: underline;
}

.table-column td a {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.table-column td a:hover {
  opacity: 0.75;
}

.footer {
     display: grid;
     grid-gap: 10px;
     grid-template-columns: repeat(3, minmax(0, 1fr));
     background-color: #799072;
     padding: clamp(15px, 3.5vw, 50px);
     color:#1F3A33;
     font-family: 'Libre Caslon Display', serif;


}

 .footer > div {
  display:flex;
  flex-direction:column;
  gap:10px

}

.footer button {
  background: none;
  border: none;
  color: #1F3A33;
  padding: 0;       
  font-size: clamp(12px, 1.1vw, 16px);
  overflow-wrap: anywhere;    
  cursor: pointer;    
}
.footer button:hover {
  text-decoration: underline;
}

.figure-compass {
  position: relative;           /* Håller den inre cirkeln (::before) på plats */
  aspect-ratio: 1 / 1;          /* Gör så att den blir rund och inte platt */
  justify-content: center;
  align-items: center;
  display: flex;
  background-color: #1F3A33;
  border-radius: 50%;
  border: 5px solid #4E6558;
  box-sizing: border-box;
  width: clamp(52px, 7vw, 95px);
  margin: clamp(6px, 2%, 12px) 0 clamp(8px, 3%, 20px) 0;
  max-width: 100%;
  border-width: clamp(2px, 0.4vw, 5px);
  --rotation: 38deg;
  animation-delay: 0s;
  
}

/* Kompassens inre cirkel */
.figure-compass::before {
  content: '';
  position: absolute;
  inset: 12%;
  border: 1.5px solid #799072;
  border-radius: 50%;
}

/* Kompassnål */
.compass-needle {
  width: 24%;
  height: 65%;
    clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); /* Gör nålen spetsig/romboid */
    transform: rotate(var(--rotation));
  background: linear-gradient(
    to bottom,
    #F7F3EB 50%,
    #799072 50%
  );
}

.start-page > section,
.tables-container,
.start-page
 {
  background: #1F3A33;
}

.video_down {
  background-color: #1F3A33;
 display: block;
  width: 100%;           /* Samma bredd som dina programtabeller (ändra till t.ex. 100% för full bredd) */
  max-width: 900px;     /* Hindrar att videon blir jättestor på breda skärmar */
  height: auto;         /* Behåller rätt proportioner */
  margin: 0 auto 30px;
  padding-bottom: 100px;
  }

.video-section {
  background-color: #1F3A33;
  display: flex;
  
}

.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(31, 58, 51, 0.55);
  border: 1px solid rgba(154, 176, 153, 0.55);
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
