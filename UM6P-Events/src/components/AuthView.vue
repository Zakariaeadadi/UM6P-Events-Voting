<script setup>
import { ref } from 'vue'
import { GraduationCap, Mail, Lock, UserRound, ArrowRight } from 'lucide-vue-next'
import { loginStudent, registerStudent } from '../services/authService'

const emit = defineEmits(['authenticated'])
const mode = ref('login')
const name = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const user = mode.value === 'login'
      ? await loginStudent(email.value, password.value)
      : await registerStudent(name.value, email.value, password.value)
    emit('authenticated', user)
  } catch (e) {
    const messages = {
      'auth/email-already-in-use': 'Cette adresse e-mail est déjà utilisée.',
      'auth/invalid-credential': 'Adresse e-mail ou mot de passe incorrect.',
      'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
      'auth/invalid-email': 'Adresse e-mail invalide.'
    }
    error.value = messages[e.code] || e.message || 'Une erreur est survenue.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-layout">
    <section class="auth-visual">
      <div class="brand"><span class="brand-mark"><GraduationCap :size="22" /></span> UM6P <span class="brand-light">EVENTS</span></div>
      <div class="visual-content">
        <span class="eyebrow">CAMPUS LIFE, YOUR VOICE</span>
        <h1>Chaque événement<br />commence par <em>votre avis.</em></h1>
        <p>Découvrez les événements du campus et participez aux décisions en un seul endroit.</p>
        <div class="visual-stats"><div><strong>01</strong><span>Connectez-vous</span></div><div><strong>02</strong><span>Découvrez</span></div><div><strong>03</strong><span>Votez</span></div></div>
      </div>
      <div class="visual-footer">Une communauté. Des idées. Des événements.</div>
    </section>

    <section class="auth-panel">
      <div class="auth-card">
        <div class="mobile-brand"><GraduationCap :size="23" /> UM6P EVENTS</div>
        <span class="eyebrow muted">{{ mode === 'login' ? 'HEUREUX DE VOUS REVOIR' : 'REJOIGNEZ LA COMMUNAUTÉ' }}</span>
        <h2>{{ mode === 'login' ? 'Bienvenue !' : 'Créer un compte' }}</h2>
        <p class="form-intro">{{ mode === 'login' ? 'Connectez-vous avec votre adresse universitaire.' : 'Inscrivez-vous avec votre e-mail universitaire.' }}</p>

        <form @submit.prevent="submit">
          <label v-if="mode === 'register'" class="field">
            <span>Nom complet</span>
            <div class="input-wrap"><UserRound :size="18" /><input v-model="name" required placeholder="Votre nom" autocomplete="name" /></div>
          </label>
          <label class="field">
            <span>Adresse e-mail universitaire</span>
            <div class="input-wrap"><Mail :size="18" /><input v-model="email" type="email" required placeholder="nom@um6p.ma" autocomplete="email" /></div>
          </label>
          <label class="field">
            <span>Mot de passe</span>
            <div class="input-wrap"><Lock :size="18" /><input v-model="password" type="password" required minlength="6" placeholder="6 caractères minimum" autocomplete="current-password" /></div>
          </label>
          <p v-if="error" class="error-message">{{ error }}</p>
          <button class="primary-button full" :disabled="loading">
            {{ loading ? 'Veuillez patienter…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}
            <ArrowRight v-if="!loading" :size="18" />
          </button>
        </form>
        <p class="switch-auth">
          {{ mode === 'login' ? 'Vous n’avez pas encore de compte ?' : 'Vous avez déjà un compte ?' }}
          <button type="button" @click="mode = mode === 'login' ? 'register' : 'login'; error = ''">
            {{ mode === 'login' ? 'S’inscrire' : 'Se connecter' }}
          </button>
        </p>
        <p class="secure-note"><Lock :size="13" /> Accès réservé aux étudiants de l’UM6P</p>
      </div>
    </section>
  </main>
</template>
