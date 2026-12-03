<script setup>
import { computed } from 'vue'
import { CalendarDays, MapPin, Check, X, Users, Clock3 } from 'lucide-vue-next'

const props = defineProps({
  event: { type: Object, required: true },
  myVote: { type: String, default: null },
  voting: { type: Boolean, default: false }
})
const emit = defineEmits(['vote'])

const dateLabel = computed(() => {
  if (!props.event.date) return 'Date à préciser'
  const date = props.event.date?.toDate ? props.event.date.toDate() : new Date(props.event.date)
  if (Number.isNaN(date.getTime())) return 'Date à préciser'
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
})
const total = computed(() => Number(props.event.yesVotes || 0) + Number(props.event.noVotes || 0))
const yesPercent = computed(() => total.value ? Math.round((Number(props.event.yesVotes || 0) / total.value) * 100) : 0)
</script>

<template>
  <article class="event-card">
    <div class="event-image" :style="{ backgroundImage: `linear-gradient(180deg, transparent 45%, rgba(9,17,30,.72)), url('${event.img || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900'}')` }">
      <span class="event-tag">{{ event.category || 'Campus' }}</span>
      <span v-if="event.isFree" class="free-tag">Gratuit</span>
      <span v-else-if="event.price !== undefined" class="price-tag">{{ event.price }} MAD</span>
    </div>
    <div class="event-body">
      <div class="event-date"><CalendarDays :size="15" /> {{ dateLabel }}</div>
      <h3>{{ event.title }}</h3>
      <p class="event-description">{{ event.description }}</p>
      <div v-if="event.location" class="event-location"><MapPin :size="14" /> {{ event.location }}</div>

      <div class="vote-summary">
        <div class="vote-numbers">
          <span><Check :size="14" /> Yes <strong>{{ event.yesVotes || 0 }}</strong></span>
          <span><X :size="14" /> No <strong>{{ event.noVotes || 0 }}</strong></span>
          <small><Users :size="13" /> {{ total }} votes</small>
        </div>
        <div class="vote-bar"><span :style="{ width: yesPercent + '%' }"></span></div>
        <div class="vote-percent"><span>{{ yesPercent }}% Yes</span><span>{{ 100 - yesPercent }}% No</span></div>
      </div>

      <div v-if="myVote" class="already-voted">
        <Check :size="16" /> Votre vote : <strong>{{ myVote.toUpperCase() }}</strong>
      </div>
      <div v-else class="vote-actions">
        <button class="vote-yes" :disabled="voting" @click="emit('vote', 'yes')"><Check :size="16" /> Yes</button>
        <button class="vote-no" :disabled="voting" @click="emit('vote', 'no')"><X :size="16" /> No</button>
      </div>
    </div>
  </article>
</template>
