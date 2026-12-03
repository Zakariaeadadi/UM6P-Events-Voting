<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { logoutStudent } from './services/authService'
import { listenToEvents, listenToMyVotes, castVote } from './services/eventService'
import AuthView from './components/AuthView.vue'
import EventCard from './components/EventCard.vue'
import { GraduationCap, Search, LogOut, CalendarDays, Sparkles, SlidersHorizontal, Plus, X, CheckCircle2 } from 'lucide-vue-next'

const user = ref(null)
const authReady = ref(false)
const events = ref([])
const myVotes = ref({})
const search = ref('')
const filter = ref('all')
const loading = ref(true)
const votingId = ref('')
const notice = ref('')
const error = ref('')
let stopEvents = null
let stopVotes = null
let stopAuth = null
let noticeTimer

const filteredEvents = computed(() => {
  return events.value.filter(event => {
    const matchesSearch = `${event.title || ''} ${event.description || ''} ${event.category || ''}`.toLowerCase().includes(search.value.toLowerCase())
    const matchesFilter = filter.value === 'all' || (filter.value === 'voted' ? !!myVotes.value[event.id] : !myVotes.value[event.id])
    return matchesSearch && matchesFilter
  })
})

function showNotice(message, isError = false) {
  notice.value = message
  error.value = isError ? message : ''
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = ''; error.value = '' }, 3500)
}

function startDataListeners(currentUser) {
  stopEvents?.()
  stopVotes?.()
  loading.value = true
  stopEvents = listenToEvents(data => {
    events.value = data
    loading.value = false
  }, e => {
    loading.value = false
    showNotice('Impossible de charger les événements : ' + e.message, true)
  })
  stopVotes = listenToMyVotes(currentUser.uid, votes => { myVotes.value = votes }, e => showNotice(e.message, true))
}

async function vote(event, choice) {
  if (!user.value || votingId.value) return
  votingId.value = event.id
  try {
    await castVote(event.id, user.value, choice)
    showNotice(`Votre vote « ${choice.toUpperCase()} » a été enregistré.`)
  } catch (e) {
    showNotice(e.message || 'Le vote n’a pas pu être enregistré.', true)
  } finally {
    votingId.value = ''
  }
}

async function logout() {
  await logoutStudent()
  events.value = []
  myVotes.value = {}
}

onMounted(() => {
  stopAuth = onAuthStateChanged(auth, currentUser => {
    user.value = currentUser
    authReady.value = true
    if (currentUser) startDataListeners(currentUser)
    else {
      stopEvents?.()
      stopVotes?.()
    }
  })
})
onUnmounted(() => {
  stopAuth?.()
  stopEvents?.()
  stopVotes?.()
  clearTimeout(noticeTimer)
})
</script>

<template>
  <AuthView v-if="authReady && !user" @authenticated="user = $event" />
  <div v-else-if="!authReady" class="loading-screen"><div class="loader"></div><span>Chargement…</span></div>
  <div v-else class="app-shell">
    <header class="topbar">
      <a class="brand dark-brand" href="#"><span class="brand-mark"><GraduationCap :size="21" /></span> UM6P <span class="brand-light">EVENTS</span></a>
      <div class="topbar-right">
        <div class="user-chip"><span class="avatar">{{ (user.displayName || user.email || 'U').charAt(0).toUpperCase() }}</span><span class="user-name">{{ user.displayName || user.email }}</span></div>
        <button class="icon-button" title="Se déconnecter" @click="logout"><LogOut :size="18" /></button>
      </div>
    </header>

    <main class="main-content">
      <section class="welcome-banner">
        <div class="welcome-copy">
          <span class="eyebrow"><Sparkles :size="14" /> LA VIE SUR LE CAMPUS</span>
          <h1>Les événements<br />qui nous <em>rassemblent.</em></h1>
          <p>Découvrez ce qui se passe sur le campus et faites entendre votre voix.</p>
        </div>
        <div class="banner-decoration"><div class="banner-orbit orbit-one"></div><div class="banner-orbit orbit-two"></div><div class="banner-core"><CalendarDays :size="45" /></div><span class="floating-dot dot-one"></span><span class="floating-dot dot-two"></span></div>
        <div class="banner-bottom"><span><span class="live-dot"></span> CAMPUS EVENTS</span><span>VOTRE AVIS COMPTE</span></div>
      </section>

      <section class="events-section">
        <div class="section-heading">
          <div><span class="eyebrow muted">À NE PAS MANQUER</span><h2>Explorer les événements <span class="count-badge">{{ events.length }}</span></h2><p>Choisissez votre réponse pour chaque événement.</p></div>
          <div class="heading-icon"><SlidersHorizontal :size="20" /></div>
        </div>

        <div class="toolbar">
          <label class="search-box"><Search :size="18" /><input v-model="search" placeholder="Rechercher un événement…" /></label>
          <div class="filter-tabs">
            <button :class="{ active: filter === 'all' }" @click="filter = 'all'">Tous</button>
            <button :class="{ active: filter === 'unvoted' }" @click="filter = 'unvoted'">À voter</button>
            <button :class="{ active: filter === 'voted' }" @click="filter = 'voted'">Mes votes</button>
          </div>
        </div>

        <div v-if="loading" class="loading-inline"><div class="loader"></div> Chargement des événements…</div>
        <div v-else-if="filteredEvents.length" class="events-grid">
          <EventCard v-for="event in filteredEvents" :key="event.id" :event="event" :my-vote="myVotes[event.id]" :voting="votingId === event.id" @vote="vote(event, $event)" />
        </div>
        <div v-else class="empty-state"><div class="empty-icon"><CalendarDays :size="27" /></div><h3>Aucun événement trouvé</h3><p>Essayez de modifier votre recherche ou revenez plus tard.</p></div>
      </section>
      <footer class="footer"><span>© 2026 UM6P Events</span><span>Conçu pour la communauté étudiante</span></footer>
    </main>

    <Transition name="toast"><div v-if="notice" class="toast-message" :class="{ danger: error }"><CheckCircle2 v-if="!error" :size="18" /><X v-else :size="18" /> {{ notice }}</div></Transition>
  </div>
</template>
