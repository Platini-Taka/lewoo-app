# Lewoo Heart rate

Application mobile (iOS et Android) pour suivre la montre connectée GPS d'un enfant : position sur la carte, zones de sécurité, alertes SOS, messages, contacts de la montre, adultes autorisés.

**Phase actuelle : interfaces uniquement.** Toutes les données sont simulées (dossier `src/mocks/`). Aucune API, aucune vraie carte, aucune animation, aucun vrai paiement. Les trois points de branchement pour la suite sont décrits dans [docs/branchements.md](docs/branchements.md).

Stack : Expo SDK 58 (React Native 0.88, React 19.3, TypeScript strict), Expo Router, React Query, Zustand, Zod, React Hook Form, i18next. Les règles du projet sont dans [CLAUDE.md](CLAUDE.md).

## Prérequis

- **Node.js 22.13 ou plus récent** (22.x à partir de 22.13, ou 24.3 et plus), exigence d'Expo SDK 58 et de React Native 0.88. Vérifiez avec `node -v`.
- npm (fourni avec Node).
- Pour essayer sur un téléphone, deux possibilités :
  - **Expo Go** : Expo Go ne prend en charge que le dernier SDK. Si la version d'Expo Go installée sur le téléphone correspond au SDK 58, il suffit de scanner le QR code. L'application n'utilise que des modules natifs inclus dans Expo Go (secure-store, localization, svg, font).
  - **Development build** si Expo Go ne correspond pas au SDK 58, ou dès qu'un module natif absent d'Expo Go sera ajouté (vraie carte par exemple) : `npx expo run:android` / `npx expo run:ios` en local (Android Studio / Xcode requis), ou `npx eas-cli@latest build --profile development` dans le cloud.
- Pour un émulateur : Android Studio (Android) ou Xcode sur macOS (iOS).

## Installation

```bash
git clone <url-du-dépôt>
cd lewoo-app
npm install
```

Aucune variable d'environnement n'est nécessaire dans cette phase. S'il en faut plus tard, elles iront dans un fichier `.env` (ignoré par Git). Toute variable `EXPO_PUBLIC_` est embarquée dans l'application : n'y mettez jamais de secret.

## Lancement

```bash
npx expo start            # serveur de développement : QR code pour Expo Go, touches a / i pour les émulateurs
npx expo start --android  # ouvre directement l'émulateur Android
npx expo start --ios      # ouvre directement le simulateur iOS (macOS)
```

Vérifications (à lancer avant chaque commit) :

```bash
npx tsc --noEmit   # types
npx expo lint      # règles de code et d'architecture
npm test           # tests Jest (dépôts, formulaires, écrans dans chaque scénario)
```

## Données simulées et scénarios

Les écrans lisent les données à travers les hooks de chaque domaine, branchés sur des dépôts simulés (délai de 300 à 800 ms). La famille de démonstration : Maman (Aïcha, administratrice), Papa (parent), Tante Mireille (lecture seule) ; deux enfants, Nathan et Grâce, avec des lieux génériques à Douala. Les numéros sont toujours masqués (`+237 6•• •• 41 12`).

| Scénario | Ce qu'il montre |
|---|---|
| `normal` | Nathan à l'école, Grâce à la maison. |
| `sos` | Nathan a appuyé sur SOS il y a 1 min : l'écran SOS plein s'ouvre. |
| `offline` | La montre de Grâce est hors ligne depuis 14 h 12, batterie 8 %. |
| `lowBattery` | La montre de Grâce est à 8 %. |
| `empty` | Compte créé, aucune montre liée. |
| `error` | Toutes les requêtes échouent (états d'erreur). |

### Menu de développement

Le menu caché `/dev` permet de changer de scénario, de choisir l'enfant affiché, d'ouvrir directement chaque écran secondaire (SOS, appel vidéo, invitation reçue, QR code non reconnu…) et de réinitialiser la session. Il s'ouvre par un **appui long** sur la carte (onglet Carte), sur le logo de l'écran d'accueil ou sur le titre du catalogue de composants (`/catalog`).

Le menu, le catalogue et leurs textes n'existent qu'en développement (`__DEV__`) : ils sont absents des builds de production.

### Identifiants de test

Il n'y a pas de compte fixe. En simulation :

- **Connexion** : n'importe quel numéro à 9 chiffres commençant par 6 (ou une adresse e-mail) et n'importe quel mot de passe non vide. Le mot de passe n'est jamais stocké, seulement un jeton simulé.
- **Code SMS** (inscription, mot de passe oublié) : `123456`, uniquement en développement (`src/shared/config/dev.ts`). Il est affiché sous le champ du code.
- **Code d'enregistrement de la montre** : n'importe quels 15 chiffres. Un code commençant par 0 simule une montre inconnue (écran « QR code non reconnu »).
- **Invitation d'un adulte** : lien `lewoo://invitation/demo-invitation` (aussi dans le menu de développement).
- **Paiement Lewoo Plus** : entièrement simulé, aucune donnée de carte saisie ; le bouton « J'ai validé le paiement » simule l'accord de l'opérateur.

Liens profonds (schéma `lewoo`) : `lewoo://sos/<alertId>`, `lewoo://invitation/<token>`.

## Configuration de l'application

`app.json` : nom « Lewoo Heart rate », slug `lewoo-heart-rate`, schéma `lewoo`, couleur principale `#4F46E5`, portrait.

> **À remplacer avant toute publication :** les identifiants `ios.bundleIdentifier` et `android.package` valent `com.votreorganisation.lewooheartrate`. Remplacez-les par l'identifiant définitif de votre organisation (même valeur que dans App Store Connect et la Google Play Console). Ils ne peuvent plus changer une fois l'application publiée.

L'icône, l'icône adaptative Android et l'écran de démarrage (`assets/images/`) sont **provisoires** : cœur blanc sur fond indigo. Le prix de Lewoo Plus est à renseigner dans `src/shared/config/subscription.ts` (`[VOTRE PRIX]`).

## Structure du projet

```
src/
├─ app/          routes Expo Router (écrans courts : ils assemblent des composants et appellent des hooks)
│  ├─ (auth)/        accueil, connexion, mot de passe oublié, invitation reçue
│  ├─ (onboarding)/  inscription, code SMS, préparation, liaison et profil de la montre
│  ├─ (tabs)/        Carte, Alertes, Messages, Famille, Montre
│  ├─ settings/      paramètres, notifications, abonnement, confidentialité, aide, invitation
│  ├─ watch/         historique, nouvelle zone, nouveau contact, hors ligne, activité, mes montres
│  └─ sos/, call.tsx, notifications.tsx, dev.tsx, catalog.tsx
├─ features/     un dossier par domaine : auth, watches, location, geofences, alerts, contacts, chat, access
│  └─ <domaine>/  components/, hooks.ts, repository.ts (+ repository.mock.ts), schemas.ts, types.ts, rules.ts, index.ts
├─ shared/       sans dépendance vers les domaines
│  ├─ ui/        composants de base (Button, Card, Field, ListRow, ConfirmDialog…)
│  ├─ map/       <AppMap> (interface unique de carte) et son dessin provisoire
│  ├─ motion/    enveloppes d'animation (sans effet aujourd'hui)
│  ├─ theme/     couleurs, typographie, espacements, différences iOS / Android (platform.ts)
│  ├─ i18n/      fr.json, en.json (mêmes clés), dev.*.json (menu de développement)
│  ├─ config/    prix de l'abonnement, valeurs de développement
│  └─ lib/       dates, distances, formatage, stockage chiffré
├─ mocks/        données simulées et scénarios
├─ store/        Zustand : scénario, enfant sélectionné, préférences
└─ test/         utilitaires de test et test de chaque écran dans chaque scénario
docs/
└─ branchements.md   cartes, API et animations : où brancher la suite
```

Règles principales (imposées par ESLint) : un domaine n'importe que l'`index.ts` d'un autre domaine ; seuls les `repository.mock.ts` lisent `mocks/` ; `shared/` ne dépend d'aucun domaine ; les différences iOS / Android passent par `shared/theme/platform.ts` ; aucun `any`.
