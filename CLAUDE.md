# Lewoo Heart rate — règles du projet

Application mobile (iOS et Android) pour suivre la montre connectée GPS d'un enfant : position, zones de sécurité, alertes SOS, messages, contacts.
Stack : Expo SDK 58 (React Native 0.88, React 19.3, TypeScript 6), Expo Router, React Compiler activé.
Voir aussi [AGENTS.md](AGENTS.md) : consulter la doc Expo versionnée (v58) avant de toucher une API Expo.

Maquettes de référence : https://claude.ai/artifact/986ucFzM7WLcGVnDmUucCJ (canevas « Application montres enfants – écrans Android et iOS »). Chaque écran y existe en version iOS et Android.

## Périmètre de la phase actuelle

- UNIQUEMENT les interfaces, alimentées par des données simulées.
- PAS d'API, PAS de vraie carte, PAS d'animations. Leurs points de branchement uniques existent déjà (repository.ts, `<AppMap>`, shared/motion) : on les ajoutera plus tard sans modifier les écrans.
- Git : l'utilisateur gère le dépôt (branche de travail `platinidev`, fusion dans `main` par Pull Request). Commit uniquement quand l'étape le demande, sur `platinidev` ; jamais de push ni de merge.

## Architecture (à respecter strictement)

```
src/
├─ app/                         routes uniquement, écrans courts
│  ├─ _layout.tsx               polices, thème, fournisseurs (React Query, i18n)
│  ├─ (auth)/                   welcome, sign-in, forgot-password, invitation
│  ├─ (onboarding)/             sign-up, verify-code, prepare-watch, link-watch, child-profile, health-consent
│  ├─ (tabs)/                   _layout, health/ (accueil : index, alerts), position/ (index = carte, history, zones), contacts, messages, watch
│  ├─ sos.tsx, call.tsx, notifications.tsx
│  ├─ settings/                 index, access, notifications, subscription, privacy, help, invite
│  └─ watch/                    new-geofence, new-contact, offline, activity, my-watches
├─ features/                    un dossier par domaine : auth, watches, location, geofences, alerts, contacts, chat, access, health
│  └─ <domaine>/  components/, repository.ts, hooks.ts, schemas.ts, types.ts, index.ts
├─ shared/
│  ├─ ui/        Button, Card, Badge, Chip, Toggle, Field, ListRow, SegmentedControl, Avatar, EmptyState, ErrorState
│  ├─ map/       AppMap.tsx (interface unique), AppMap.placeholder.tsx (dessin), types.ts (Coordinate, Marker, Circle, Route)
│  ├─ motion/    FadeIn, SlideUp, PressScale, Pulse : aujourd'hui sans effet, ils affichent seulement leur contenu
│  ├─ theme/     colors.ts, typography.ts, spacing.ts, platform.ts, health.ts (couleurs des écrans santé, thème clair)
│  ├─ i18n/      fr.json, en.json, index.ts (français par défaut, langue détectée avec expo-localization)
│  └─ lib/       dates, distances, formatage, wrapper expo-secure-store
├─ mocks/        données simulées + scenarios.ts (normal, sos, offline, lowBattery)
└─ store/        Zustand : enfant sélectionné, scénario affiché
```

## Règles d'architecture

- Un écran (src/app/) assemble des composants et appelle des hooks. Aucune logique de données dans src/app/.
- Les écrans n'importent JAMAIS `mocks/` directement. Ils passent par les hooks du domaine (useWatches, useAlerts…), branchés sur React Query.
- `repository.ts` : l'interface du dépôt et son unique point de branchement (`export const xRepository = createMockXRepository()`). `repository.mock.ts` : l'implémentation simulée, qui passe par `simulate()` de `mocks/` (délai 300–800 ms, erreur réseau en scénario `error`). Une implémentation HTTP remplacera la ligne de branchement sans toucher aux hooks. Chaque écran gère les états chargement, erreur et vide.
- Les sorties des dépôts sont validées par les schémas Zod du domaine. Les règles métier liées aux capacités de la montre sont dans `features/<domaine>/rules.ts` et lèvent une `AppError` (`shared/lib/errors.ts`) avec un code (`limit_reached`, `invalid_input`, `network`…).
- `index.ts` d'un domaine n'exporte que les hooks, les types publics et les composants de `components/` (jamais le dépôt, le store ni les schémas).
- Un domaine n'importe que l'`index.ts` d'un autre domaine. `shared/` ne dépend d'aucun domaine (ni de `mocks/`, ni de `store/`). Seuls les `repository.mock.ts` (et les tests) lisent `mocks/`. Règle ESLint `no-restricted-imports` qui l'impose.
- Listes longues (conversation, notifications) : `FlatList` / `SectionList`.
- Session : `features/auth/sessionStore.ts` (Zustand persisté chiffré via `shared/lib/secureStorage.ts`, jeton simulé uniquement, jamais le mot de passe). Les redirections (welcome / étape d'inscription atteinte / Santé) sont décidées par `features/auth/routing.ts` et appliquées par `useAuthRedirect()` dans `_layout.tsx`. En simulation, le code SMS valide est `123456`, en `__DEV__` uniquement (`shared/config/dev.ts`, absent des builds de production). Les textes du menu de développement et du catalogue sont dans `shared/i18n/dev.fr.json` / `dev.en.json`, chargés en `__DEV__` seulement.
- Préférences du compte (notifications, conservation de l'historique) : `store/preferencesStore.ts`, Zustand persisté via `shared/lib/secureStorage.ts`, conservées après redémarrage. Les alertes SOS ne sont pas désactivables.
- Abonnement : prix et limites des formules dans `shared/config/subscription.ts` (seul endroit). Paiement entièrement simulé : aucune donnée de carte saisie, validation mobile money simulée.
- Invitation d'un adulte : lien profond `lewoo://invitation/<token>` (route `(auth)/invitation/[token]`, ouverte quel que soit l'état de session). Jeton de démonstration `demo-invitation` dans le menu de développement.
- Navigation : onglets Santé, Position, Contacts, Messages, Montre. Santé est l'écran d'arrivée après connexion (`features/auth/routing.ts`). Position est une pile (carte, trajets, zones) avec le sélecteur `PositionSwitch` ; `openPositionView()` (features/location) passe d'une vue à l'autre. Contacts = contacts d'urgence de la montre ; les adultes ayant accès à l'app sont dans Paramètres › Accès à l'application. La liste des alertes s'ouvre avec la cloche (écran `notifications`).
- Santé : consentement par enfant enregistré dans le dépôt `features/health` (écran `health-consent`, après le profil de l'enfant ou depuis l'onglet Santé). Sans consentement, l'onglet Santé n'affiche qu'une invitation. Les mesures disponibles viennent de `watch.capabilities.healthMetrics`. Alertes santé désactivées par défaut, seuils choisis par le parent, jamais pré-remplis.
- SOS : un SOS non pris en charge ouvre l'écran plein `sos/[alertId]` (`useOpenActiveSos()` dans `_layout.tsx`). Lien profond prévu pour les notifications push : `lewoo://sos/<alertId>` (schéma `lewoo` dans app.json).
- Les différences iOS / Android passent par `shared/theme/platform.ts`, jamais par des `Platform.OS` dispersés dans les écrans.
- La carte passe toujours par `<AppMap>` (centre, zoom, marqueurs, cercles en mètres, tracé, onRegionChange). Le placeholder dessine des rues stylisées, les cercles et les marqueurs.
- Les capacités de la montre (15 contacts, 3 numéros SOS, 3 zones, rayon minimum 200 m, message vocal 15 s, texte 30 caractères, 3 réveils) sont des valeurs par défaut dans `features/watches`, attachées à chaque montre simulée : aucune constante en dur dans les écrans.
- Code, noms de fichiers et de routes en anglais. Tous les textes visibles passent par i18n (fr et en, mêmes clés dans les deux fichiers).
- Animations : uniquement via `shared/motion` (aujourd'hui sans effet).

## Sécurité

- TypeScript `"strict": true`, aucun `any`.
- Aucun secret, clé ou mot de passe dans le code. Toute variable `EXPO_PUBLIC_` est publique (embarquée dans le bundle).
- `.env` et `.env.*` dans `.gitignore`.
- Aucune vraie donnée personnelle dans les mocks : numéros masqués (`+237 6•• •• 41 12`), lieux génériques à Douala, aucune photo réelle (avatars = initiales).
- Stockage sensible prévu avec expo-secure-store (wrapper dans `shared/lib`, sans utilisation réelle pour l'instant).
- Pas d'écoute discrète de la montre : l'enfant doit toujours voir quand un appel ou une photo est en cours. Aucune fonction « écoute silencieuse » ni prise de photo cachée, et l'interface le dit.
- Le moins de dépendances possible. Demander à l'utilisateur avant d'en ajouter une qui n'est pas listée ci-dessous.

## Dépendances autorisées

```
npm install @tanstack/react-query zustand zod react-hook-form @hookform/resolvers i18next react-i18next
npx expo install expo-localization expo-secure-store expo-font @expo-google-fonts/plus-jakarta-sans
npx expo install react-native-svg   # anneau d'activité (accord de l'utilisateur, étape 5)
npx expo install expo-linear-gradient   # écrans santé (accord de l'utilisateur, étape santé 1)
```
Plus ce qui est déjà dans le projet généré, `@expo/vector-icons` (jeu d'icônes imposé, absent du modèle SDK 58) et l'outillage ESLint installé par `npx expo lint` (eslint, eslint-config-expo).

## Design (respecter les maquettes)

- Police : Plus Jakarta Sans (400, 500, 600, 700, 800).
- Couleurs :
  - indigo principal `#4F46E5` (foncé `#3730A3`, clair `#ECEBFF`)
  - texte `#14183A`, texte secondaire `#5B6178`
  - fond iOS `#F4F5FA`, fond Android `#FBFAFF`, surfaces `#FFFFFF`, bordures `#DADCE6`
  - vert « en sécurité » `#0E9F6E` (texte `#08765A`, fond `#E3F6EE`)
  - orange avertissement `#B45309` (fond `#FFF1E6`)
  - rouge réservé au SOS `#C0281C` (fond `#FDE8E6`)
- Rayons : cartes 16 px ; boutons 14 px sur iOS, en pilule (26 px) sur Android.
- Cibles tactiles d'au moins 44 px, contraste du texte d'au moins 4,5:1, `accessibilityLabel` sur chaque bouton icône.
- Icônes : un seul jeu cohérent en trait, celui fourni avec Expo (`@expo/vector-icons`). Pas d'emoji.
- iOS : grands titres et barre d'onglets simple. Android : barre d'application et barre de navigation Material avec pastille sur l'onglet actif, bouton flottant « Localiser » sur la carte.
- Onglets : Santé, Position, Contacts, Messages, Montre (icônes Ionicons fitness, location, people, chatbubble, watch).

## Données simulées

- Famille : Maman (Aïcha, administratrice), Papa (parent), Tante Mireille (lecture seule).
- Enfants : Nathan (montre avec capteurs santé, en ligne, à l'école, batterie 76 %, GPS précision 8 m) et Grâce (montre actuelle : activité et sommeil seulement ; hors ligne depuis 14 h 12, batterie 8 %, dans le scénario normal).
- Coordonnées réelles à Douala pour la maison, l'école et un trajet (6 h 58 → 7 h 42).
- Chaque position a une source (`gps`, `wifi`, `lbs`), une précision en mètres et une heure.
- Zones Maison (250 m) et École (300 m). Messages vocaux et texte avec état lu ou reçu. Alertes SOS, zone, batterie, hors ligne.
- Scénarios : `normal`, `sos`, `offline`, `lowBattery`, `empty`, `error` (liste dans `store/scenarios.ts`, données dans `mocks/scenarios.ts`), choisis dans le menu de développement caché `/dev` (appui long sur le titre du catalogue, `__DEV__` uniquement).
- Les horodatages simulés partent de l'horloge réelle : « 7 h 42 » = le dernier 7 h 42 passé, jamais dans le futur.

## Ordre de travail (une étape à la fois)

1. Thème, polices, i18n, fournisseurs, composants shared/ui, AppMap placeholder, motion.
2. Mocks, scénarios, repository + hooks de chaque domaine.
3. Onglets : Carte, Alertes et zones, Messages, Famille, Montre.
4. Inscription et mise en service.
5. Écrans secondaires.
6. Compte et paramètres. Menu de développement caché pour changer de scénario.
7. Finition de la phase « interfaces » (tag `v0.1.0-interfaces`). Suite : brancher cartes, API et animations selon [docs/branchements.md](docs/branchements.md).
8. Santé (maquette, page « Santé (nouveau) ») : 0 bis navigation réorganisée autour de la santé (fait) ; puis jetons de design, modèle et mock, composants, écrans, animations légères.

## Vérifications à chaque étape

- `npx tsc --noEmit` sans erreur.
- `npx expo lint` sans erreur.
- `npm test` (Jest + jest-expo) sans échec. Les tests de dépôt utilisent `setMockScenario()` de `mocks/testing.ts`. Les tests de composants utilisent `renderWithProviders()` de `src/test/` (i18n en français, React Query sans relance ni minuteurs), et `await fireEvent…` (Testing Library 14).
- L'application démarre avec `npx expo start`.
- Résumer ce qui a été fait, ce qui reste, et toute décision prise à la place de l'utilisateur.
