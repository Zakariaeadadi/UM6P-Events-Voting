import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth'
import { auth, UNIVERSITY_EMAIL_DOMAIN } from '../firebase'

export function isUniversityEmail(email) {
  const normalized = email.trim().toLowerCase()
  return normalized.endsWith(`@${UNIVERSITY_EMAIL_DOMAIN}`)
}

export async function registerStudent(name, email, password) {
  if (!isUniversityEmail(email)) {
    throw new Error(`Utilisez une adresse universitaire @${UNIVERSITY_EMAIL_DOMAIN}.`)
  }

  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(credential.user, { displayName: name.trim() })
  return credential.user
}

export async function loginStudent(email, password) {
  if (!isUniversityEmail(email)) {
    throw new Error(`Utilisez une adresse universitaire @${UNIVERSITY_EMAIL_DOMAIN}.`)
  }
  return (await signInWithEmailAndPassword(auth, email.trim(), password)).user
}

export function logoutStudent() {
  return signOut(auth)
}
