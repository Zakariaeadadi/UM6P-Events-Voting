# UM6P Events Voting — TP 6

Application Vue 3 + Firebase permettant aux étudiants de s'inscrire, consulter les événements et voter Yes/No.

## 1. Prérequis

- Node.js 20 ou version récente
- Un compte Google
- Un projet créé dans [Firebase Console](https://console.firebase.google.com/)
- Firebase CLI pour le déploiement

## 2. Configurer Firebase

1. Créer un projet Firebase.
2. Dans **Authentication > Sign-in method**, activer **Email/Password**.
3. Dans **Firestore Database**, créer une base de données.
4. Dans **Project settings > General > Your apps**, créer une application Web et copier sa configuration.
5. Copier `.env.example` vers `.env`, puis remplacer les valeurs par celles du projet Firebase.
6. Vérifier `VITE_UNIVERSITY_EMAIL_DOMAIN`. La valeur fournie est `um6p.ma`. Si les adresses étudiantes réelles utilisent un autre domaine, modifier cette valeur et la même expression dans `firestore.rules`.

> Important : la restriction du domaine est contrôlée dans l'interface et dans les règles Firestore. Il faut que les deux domaines soient identiques.

## 3. Installer et lancer

```bash
npm install
cp .env.example .env
# Remplir les variables Firebase dans .env
npm run dev
```

Ouvrir l'adresse locale affichée par Vite (généralement http://localhost:5173).

Pour vérifier la compilation :

```bash
npm run build
```

## 4. Ajouter les événements dans Firestore

Créer une collection `events`. Ajouter un document par événement avec les champs suivants :

| Champ | Type | Exemple |
|---|---|---|
| title | string | Concert de fin d'année |
| description | string | Un concert pour célébrer la fin de l'année universitaire. |
| date | timestamp | Date/heure Firestore |
| img | string | URL publique d'une image |
| category | string | Culture |
| location | string | Amphithéâtre |
| isFree | boolean | true |
| price | number | 100 |
| yesVotes | number | 0 |
| noVotes | number | 0 |
| createdAt | timestamp | Date de création |
| updatedAt | timestamp | Date de modification |

`price` peut être omis pour un événement gratuit. Ajouter `isFree: true` ou `false`.

Exemple de document :

```json
{
  "title": "Concert de fin d'année",
  "description": "Un concert pour célébrer la fin de l'année universitaire.",
  "date": "Créer un Timestamp depuis la console Firestore",
  "img": "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80",
  "category": "Culture",
  "location": "Campus UM6P",
  "isFree": true,
  "yesVotes": 0,
  "noVotes": 0
}
```

Pour le champ `date`, choisir le type **timestamp** dans Firestore, et non une chaîne de caractères. Les compteurs doivent commencer à zéro.

## 5. Structure des données de vote

Deux emplacements sont écrits lors du vote :

- `votes/{eventId}_{uid}` : document unique qui empêche un deuxième vote pour le même événement.
- `users/{uid}/votes/{eventId}` : permet de retrouver les votes de l'étudiant connecté.

Le vote et l'incrément du compteur de l'événement sont réalisés dans une transaction Firestore. Les événements et les votes personnels sont écoutés avec `onSnapshot`, ce qui permet leur mise à jour en temps réel.

## 6. Sécurité Firestore

Publier les règles fournies dans `firestore.rules`. Elles limitent la lecture aux comptes universitaires, interdisent la modification/suppression des votes et encadrent l'incrément des compteurs lors de la création d'un vote.

Les règles fournies utilisent le domaine `um6p.ma` : adaptez-le si nécessaire avant publication.

## 7. Déployer sur Firebase Hosting

Installer Firebase CLI si ce n'est pas déjà fait :

```bash
npm install -g firebase-tools
firebase login
firebase projects:list
```

Initialiser le projet dans ce dossier (choisir le projet Firebase créé, Hosting et Firestore si demandé) :

```bash
firebase use --add
```

Déployer les règles et l'application :

```bash
npm run build
firebase deploy --only firestore:rules,hosting
```

Firebase affichera l'URL publique de l'application.

## 8. Scénario de démonstration

1. Créer un compte avec une adresse étudiante autorisée.
2. Se déconnecter puis se reconnecter.
3. Vérifier que les événements de Firestore apparaissent.
4. Voter Yes pour un événement.
5. Constater que le compteur Yes change sans recharger la page.
6. Vérifier que les boutons de vote disparaissent pour cet événement.
7. Essayer de voter une deuxième fois : l'application et les règles Firestore doivent refuser l'opération.
8. Se connecter avec un autre compte étudiant et vérifier qu'il peut voter une fois sur le même événement.

## Remarque

Le projet utilise le domaine `um6p.ma` comme valeur initiale, car le sujet demande un e-mail universitaire UM6P sans préciser explicitement le domaine exact. Vérifier le format réel des adresses fourni par l'établissement avant la démonstration.
