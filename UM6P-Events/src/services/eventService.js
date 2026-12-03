import {
  collection,
  onSnapshot,
  doc,
  runTransaction,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore'
import { db } from '../firebase'

export function listenToEvents(onData, onError) {
  const eventsQuery = query(collection(db, 'events'), orderBy('date', 'asc'))
  return onSnapshot(eventsQuery, snapshot => {
    onData(snapshot.docs.map(item => ({ id: item.id, ...item.data() })))
  }, onError)
}

export function listenToMyVotes(userId, onData, onError) {
  return onSnapshot(collection(db, 'users', userId, 'votes'), snapshot => {
    const result = {}
    snapshot.docs.forEach(item => { result[item.id] = item.data().vote })
    onData(result)
  }, onError)
}

export async function castVote(eventId, user, vote) {
  if (!['yes', 'no'].includes(vote)) throw new Error('Vote invalide.')

  const eventRef = doc(db, 'events', eventId)
  // Un document par couple événement/étudiant : impossible de voter deux fois.
  const voteRef = doc(db, 'votes', `${eventId}_${user.uid}`)
  const userVoteRef = doc(db, 'users', user.uid, 'votes', eventId)

  await runTransaction(db, async transaction => {
    const existingVote = await transaction.get(voteRef)
    const eventSnapshot = await transaction.get(eventRef)

    if (!eventSnapshot.exists()) throw new Error('Cet événement n’existe plus.')
    if (existingVote.exists()) throw new Error('Vous avez déjà voté pour cet événement.')

    const event = eventSnapshot.data()
    const yesVotes = Number(event.yesVotes || 0) + (vote === 'yes' ? 1 : 0)
    const noVotes = Number(event.noVotes || 0) + (vote === 'no' ? 1 : 0)

    transaction.set(voteRef, {
      eventId,
      userId: user.uid,
      vote,
      createdAt: serverTimestamp()
    })
    transaction.set(userVoteRef, {
      eventId,
      vote,
      createdAt: serverTimestamp()
    })
    transaction.update(eventRef, {
      yesVotes,
      noVotes,
      updatedAt: serverTimestamp()
    })
  })
}
