# Points de branchement

La phase « interfaces » est terminée : chaque écran fonctionne avec des données simulées, un dessin de carte provisoire et des animations sans effet. Trois points de branchement uniques permettent d'aller plus loin **sans toucher aux écrans**. Pour chacun : les fichiers à modifier et ceux qui ne doivent pas changer.

Règle commune : si un écran de `src/app/` ou un composant de `src/features/*/components/` doit être modifié pour un branchement, c'est que l'interface du point de branchement est incomplète. Corrigez l'interface (de façon compatible), pas l'écran.

Avant d'ajouter une dépendance qui n'est pas listée dans [CLAUDE.md](../CLAUDE.md), demandez l'accord du responsable du projet. Installez-la avec `npx expo install <paquet>` pour obtenir une version compatible avec le SDK 58.

---

## 1. Cartes : `<AppMap>`

Aujourd'hui, `<AppMap>` affiche `AppMap.placeholder.tsx` : des rues stylisées, les zones (cercles en mètres), les marqueurs et le tracé, avec déplacement au doigt.

### À modifier

| Fichier | Changement |
|---|---|
| `src/shared/map/AppMap.tsx` | Rendre la vraie carte à partir des mêmes `AppMapProps` : `center` + `zoom` → région du fournisseur, `markers`, `circles` (rayon en mètres), `route`, `onRegionChange` (renvoyer `{ center, zoom }`). Garder le placeholder pour le web et les tests si le fournisseur ne les prend pas en charge. |
| `src/shared/map/projection.ts` | Seulement si la conversion zoom ↔ région du fournisseur l'exige (`metersPerPixel`, `fitRegion` sont déjà là). |
| `app.json` | Plugin de configuration du fournisseur de carte. Une clé d'API de carte ne va **jamais** dans le code ni dans une variable `EXPO_PUBLIC_` lisible par tous : utilisez les secrets EAS et la configuration du plugin, avec une clé restreinte à l'identifiant de l'application. |
| `package.json` | La bibliothèque de carte (après accord). Une carte native impose un **development build** : Expo Go ne suffit plus. |

### Ne doit pas changer

- `src/shared/map/types.ts` : l'interface `AppMapProps` (on peut ajouter des props facultatives, jamais en retirer ni en renommer).
- Tous les écrans qui affichent une carte : `MapHomeView`, `HistoryView`, `ZonesAlertsView`, `NewGeofenceForm`, `SosAlertView` et les routes de `src/app/`.
- Aucun écran n'importe la bibliothèque de carte : seul `AppMap.tsx` le fait.

### Points d'attention

- Les cercles restent en **mètres** (zones de 200 m minimum, précision GPS) : utilisez l'objet « cercle » du fournisseur, pas un rayon en pixels.
- Accessibilité : chaque marqueur porte déjà un `accessibilityLabel` ; il doit rester annoncé.
- Le test `src/test/screens.test.tsx` rend chaque écran avec la carte : si le fournisseur ne s'exécute pas sous Jest, gardez le placeholder en environnement de test.

---

## 2. API : `repository.ts` de chaque domaine

Chaque domaine expose une interface de dépôt et **une seule ligne de branchement** :

```ts
// src/features/chat/repository.ts
export const chatRepository: ChatRepository = createMockChatRepository();
```

| Domaine | Fichier | Interface |
|---|---|---|
| auth | `src/features/auth/repository.ts` | `AuthRepository` (session, connexion, inscription, code SMS, mot de passe, paiement, suppression du compte) |
| watches | `src/features/watches/repository.ts` | `WatchesRepository` (montres, liaison, réglages, commandes, activité) |
| location | `src/features/location/repository.ts` | `LocationRepository` (dernière position, trajets, effacement de l'historique) |
| geofences | `src/features/geofences/repository.ts` | `GeofencesRepository` (zones) |
| alerts | `src/features/alerts/repository.ts` | `AlertsRepository` (alertes, SOS, prise en charge) |
| contacts | `src/features/contacts/repository.ts` | `ContactsRepository` (répertoire, numéros SOS) |
| chat | `src/features/chat/repository.ts` | `ChatRepository` (messages) |
| access | `src/features/access/repository.ts` | `AccessRepository` (adultes, invitations, journal des consultations, export des données) |

### À modifier

| Fichier | Changement |
|---|---|
| `src/features/<domaine>/repository.http.ts` (nouveau) | `createHttpXRepository()` qui implémente la même interface. Chaque réponse passe par le schéma Zod du domaine (`xSchema.parse(...)`) ; chaque échec devient une `AppError` avec son code (`network`, `not_found`, `unauthorized`, `invalid_code`, `limit_reached`…) pour que les écrans affichent le bon message. |
| `src/features/<domaine>/repository.ts` | Remplacer la ligne de branchement : `createMockXRepository()` → `createHttpXRepository()`. Rien d'autre. |
| `src/shared/lib/` (nouveau client HTTP, par exemple `http.ts`) | URL de base, ajout du jeton, rafraîchissement, délais. L'URL du serveur est une configuration publique ; aucun secret dans l'application. |
| `src/features/auth/sessionStore.ts` | Stocker le vrai jeton (et le jeton de rafraîchissement) dans le stockage chiffré `shared/lib/secureStorage.ts`, comme le jeton simulé aujourd'hui. **Jamais le mot de passe.** |

Domaine par domaine : on peut brancher l'API d'un domaine pendant que les autres restent simulés.

### Ne doit pas changer

- `hooks.ts` de chaque domaine (clés React Query, invalidations) et tout ce qui les appelle : `components/`, `src/app/`.
- `schemas.ts` et `types.ts` : si l'API renvoie un autre format, adaptez-le dans `repository.http.ts`, pas dans les types utilisés par les écrans.
- `rules.ts` : les règles liées aux capacités de la montre (15 contacts, 3 numéros SOS, 3 zones, rayon minimum 200 m…) restent la référence côté application, même si le serveur les vérifie aussi.
- `repository.mock.ts` et `src/mocks/` : ils restent la base des tests (`setMockScenario()`) et du menu de développement.

### Points d'attention

- Code SMS `123456` et menu de développement : ils ne concernent que les dépôts simulés et `__DEV__`. Le vrai serveur envoie le code par SMS.
- Paiement : `startPlusPayment` / `confirmPlusPayment` deviennent l'appel au prestataire mobile money (Orange Money, MTN MoMo) via **votre serveur**. L'application ne saisit jamais de données de carte.
- Numéros de téléphone : le numéro complet n'est envoyé qu'à la création (contact, invitation, montre) ; les réponses ne contiennent que la forme masquée (`maskedPhoneSchema` le vérifie).
- SOS et invitations arrivent par lien profond (`lewoo://sos/<alertId>`, `lewoo://invitation/<token>`) : les notifications push devront ouvrir ces liens.

---

## 3. Animations : `shared/motion`

Les enveloppes `FadeIn`, `SlideUp`, `PressScale` et `Pulse` affichent aujourd'hui leur contenu sans effet. Leurs props (`delay`, `duration`, `pressed`, `scale`…) font déjà partie de l'API.

### À modifier

| Fichier | Changement |
|---|---|
| `src/shared/motion/FadeIn.tsx`, `SlideUp.tsx`, `PressScale.tsx`, `Pulse.tsx` | Animer avec `react-native-reanimated` (déjà installé avec Expo). |
| `src/shared/motion/types.ts` | Seulement pour ajouter des props facultatives. |
| `src/shared/ui/Button.tsx`, `IconButton.tsx` | Transmettre l'état `pressed` à `PressScale`, qui les enveloppe déjà. |

### Ne doit pas changer

- Les écrans et les composants des domaines : ils ne contiennent aucune animation, et n'importent ni Reanimated ni `Animated`.
- Le placement des enveloppes : une animation s'ajoute en entourant un élément d'un composant de `shared/motion`, jamais en animant un écran directement.

### Points d'attention

- Respecter le réglage système « Réduire les animations » (`useReducedMotion` de Reanimated) : sans animation, le contenu doit s'afficher immédiatement.
- Aucune information ne doit dépendre d'une animation : l'alerte SOS reste lisible et annoncée même si `Pulse` ne bouge pas.
- Les tests (`npm test`) doivent continuer à passer : sous Jest, les animations doivent s'exécuter immédiatement ou être désactivées.
