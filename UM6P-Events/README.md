# UM6P Events Voting — TP 6

Application web développée avec **Vue 3 et Firebase** permettant aux étudiants de consulter les événements universitaires et de voter (Yes/No).

## Liens

- **Application :** https://um6p-36907.web.app/

## Technologies

- Vue 3
- Vite
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting

## Fonctionnalités

- Inscription et connexion par e-mail universitaire.
- Consultation des événements.
- Vote Yes/No pour chaque événement.
- Un seul vote par étudiant et par événement.
- Mise à jour des compteurs en temps réel.

## Installation

```bash
git clone https://github.com/Zakariaeadadi/UM6P-Events-Voting.git
cd UM6P-Events-Voting/UM6P-Events
npm install
```

Créer un fichier `.env` à partir de `.env.example`, puis configurer les informations Firebase.

```bash
cp .env.example .env
npm run dev
```

## Déploiement

```bash
npm run build
firebase login
firebase use --add
firebase deploy
```

## Configuration Firestore

- Activer Email/Password dans Firebase Authentication.
- Créer une collection `events` et ajouter les événements.
- Publier les règles de sécurité du fichier `firestore.rules`.

**Remarque :** Le domaine universitaire configuré par défaut est `um6p.ma`. Il peut être adapté selon les adresses e-mail utilisées par l'établissement.
