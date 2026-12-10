# Comprendre le code de Lewoo Heart rate

Ce guide explique comment l'application est construite, en partant de ce que vous avez appris dans la formation (projet « mes-taches », séances 1 à 4) : composants, props, `useState`, `Pressable`, styles conditionnels. Chaque nouvelle notion est reliée à une notion que vous connaissez déjà.

Ouvrez-le dans VS Code avec l'aperçu Markdown (`Ctrl+Maj+V`) : les liens ouvrent les fichiers.

---

## 1. Lewoo, c'est « mes-taches » en plus grand

| Dans mes-taches (séance 4) | Dans Lewoo | Rôle |
|---|---|---|
| `App.js` | [src/app/](../src/app/) (un fichier par écran) | Les écrans |
| `src/components/` | [src/features/\*/components/](../src/features/) et [src/shared/ui/](../src/shared/ui/) | Les composants |
| `src/data/taches.js` | [src/mocks/](../src/mocks/) | Les données (fausses pour l'instant) |
| `src/utils/taches.js` | `src/features/*/rules.ts` et [src/shared/lib/](../src/shared/lib/) | Les fonctions de calcul |
| `src/constants/theme.js` | [src/shared/theme/](../src/shared/theme/) | Couleurs, espacements, polices |
| Le texte écrit directement : `"Ajouter"` | [src/shared/i18n/fr.json](../src/shared/i18n/fr.json) et [en.json](../src/shared/i18n/en.json) | Les textes, en français et en anglais |

Trois différences importantes :

1. **TypeScript** : les fichiers finissent par `.ts` / `.tsx` au lieu de `.js`. On y écrit les mêmes choses qu'en JavaScript, plus des **types** qui décrivent les données (voir la partie 6).
2. **Les données arrivent avec un délai**, comme si elles venaient d'un serveur. Chaque écran doit donc gérer 4 cas : chargement, erreur, liste vide, données reçues.
3. **Le code est rangé par sujet** (« domaine ») : tout ce qui concerne la position est dans `features/location`, les alertes dans `features/alerts`, etc.

---

## 2. La carte du projet

```
src/
├─ app/          LES ÉCRANS. Le nom du fichier = l'adresse de l'écran (expo-router).
│                (tabs)/position/index.tsx = onglet Position (carte), settings/index.tsx = /settings ...
├─ features/     UN DOSSIER PAR SUJET
│  ├─ watches/      les montres (batterie, réglages, capacités)
│  ├─ location/     la position et les trajets
│  ├─ geofences/    les zones de sécurité (Maison, École)
│  ├─ alerts/       les alertes et le SOS
│  ├─ chat/         les messages
│  ├─ contacts/     les contacts de la montre
│  ├─ access/       la famille, les droits, les invitations
│  └─ auth/         connexion, inscription, abonnement
├─ shared/       LES BRIQUES COMMUNES, utilisées partout
│  ├─ ui/           Button, Card, Badge, AppText, Toggle, Field...
│  ├─ theme/        colors, spacing, typography, radius, platform (iOS / Android)
│  ├─ i18n/         fr.json, en.json (tous les textes)
│  ├─ map/          AppMap (le dessin de la carte)
│  └─ lib/          petites fonctions (dates, distances, téléphone...)
├─ mocks/        LES FAUSSES DONNÉES (Nathan, Grâce, Maman, Papa...)
└─ store/        L'ÉTAT GLOBAL (l'enfant choisi, le scénario de test)
```

Dans chaque dossier de `features/`, on retrouve toujours les mêmes fichiers :

| Fichier | Contenu | Équivalent dans votre formation |
|---|---|---|
| `components/` | les composants d'écran (ex. `MapHomeView.tsx`) | `src/components/` |
| `hooks.ts` | les fonctions `useXxx()` qui chargent les données | le `useState` de `App.js` |
| `repository.ts` | la liste des opérations possibles (lire, ajouter, supprimer) | — |
| `repository.mock.ts` | ces opérations, faites sur les fausses données | les fonctions de `utils/taches.js` |
| `schemas.ts` | la forme exacte des données, vérifiée | `validerTitre()` en plus complet |
| `types.ts` | les types TypeScript | — |
| `rules.ts` | les règles métier (limites, calculs) | `utils/taches.js` |
| `index.ts` | ce que le dossier « montre » aux autres dossiers | — |

---

## 3. Suivre un écran de bout en bout : la carte de l'onglet Position

Pour comprendre tout le projet, il suffit de suivre un écran du début à la fin. Tous les autres sont construits de la même façon.

```
src/app/(tabs)/position/index.tsx            ① la route : décide où aller quand on appuie
        │ utilise
        ▼
features/location/components/MapHomeView.tsx ② le composant d'écran : ce qu'on voit
        │ appelle
        ▼
features/location/hooks.ts  useLastPosition  ③ le hook : charge la position
        │ appelle
        ▼
features/location/repository.ts              ④ le dépôt : « donne-moi la dernière position »
        │ branché sur
        ▼
features/location/repository.mock.ts         ⑤ la simulation : cherche dans les fausses données
        │ lit
        ▼
src/mocks/  (family.ts, places.ts, trip.ts)  ⑥ les fausses données
```

### ① La route : [src/app/(tabs)/position/index.tsx](../src/app/(tabs)/position/index.tsx)

```tsx
export default function PositionScreen() {
  const unreadAlerts = useUnreadAlertCount();

  return (
    <DevMenuTrigger>
      <MapHomeView
        unreadAlerts={unreadAlerts}
        onOpenNotifications={() => router.push('/notifications')}
        onCall={(watchId) => router.push({ pathname: '/call', params: { watchId } })}
        onMessage={() => router.navigate('/messages')}
        ...
      />
    </DevMenuTrigger>
  );
}
```

C'est exactement le principe de votre `App.js` à la séance 4 :

```js
<TaskForm onAjouter={ajouterTache} />
```

`MapHomeView` reçoit des **fonctions en props** (`onCall`, `onMessage`...). Quand on appuie sur « Appeler », le composant appelle `onCall(...)`, et c'est la route qui décide d'ouvrir l'écran `/call`.

- `router.push('/notifications')` ouvre un écran par-dessus (le bouton Retour revient ici). C'est comme votre `<Link href="/insta">`, mais déclenché dans une fonction.
- `router.navigate('/messages')` va sur l'onglet Messages.

**Règle du projet** : les fichiers de `src/app/` restent courts. Ils assemblent des composants et décident de la navigation, rien de plus.

### ② Le composant d'écran : [MapHomeView.tsx](../src/features/location/components/MapHomeView.tsx)

**Les props attendues** sont décrites en haut du fichier :

```tsx
export interface MapHomeViewProps {
  unreadAlerts: number;
  onCall: (watchId: string) => void;
  onMessage: () => void;
  ...
}
```

Cette description dit à TypeScript « ce composant reçoit un nombre `unreadAlerts`, une fonction `onCall` qui prend un texte... ». Si vous oubliez une prop dans `position/index.tsx`, VS Code la souligne en rouge.

**Les données** viennent de hooks, appelés au début du composant, comme vos `useState` :

```tsx
const selected = useSelectedWatch();        // la montre choisie (Nathan ou Grâce)
const watch = selected.watch;
const position = useLastPosition(watch?.id); // sa dernière position
const zones = useGeofences(watch?.id);      // ses zones de sécurité
```

**Les 4 états de l'écran** sont choisis avec des `if / else` :

```tsx
let panel;
if (selected.isPending || (watch && position.isPending)) panel = <PanelSkeleton />;   // chargement
else if (selected.isError || position.isError) panel = <ErrorState onRetry={...} />;  // erreur
else if (!watch) panel = <EmptyState title={t('map.noWatchTitle')} ... />;            // aucune montre
else if (!position.data) panel = <EmptyState ... />;                                  // pas de position
else panel = <StatusPanel watch={watch} position={position.data} ... />;              // données OK
```

Puis `{panel}` est affiché plus bas dans le JSX. C'est la même idée que votre `{erreur !== '' ? <Text>{erreur}</Text> : null}`, avec plus de cas.

**Le panneau du bas** (`StatusPanel`, plus bas dans le même fichier) contient les trois boutons :

```tsx
<View style={styles.actions}>
  <Button label={t('mapTab.call')} icon="call-outline" variant="secondary" size="compact"
          fullWidth={false} style={styles.flex} onPress={() => onCall(watch.id)} disabled={!watch.online} />
  <Button label={t('mapTab.message')} ... onPress={onMessage} />
  <Button label={t('mapTab.trips')}   ... onPress={() => onHistory(watch.id)} />
</View>
```

- `t('mapTab.call')` va chercher le texte « Appeler » dans `fr.json` (voir la partie 5).
- `disabled={!watch.online}` : le bouton Appeler est grisé si la montre est hors ligne.
- `style={styles.flex}` : `flex: 1`, donc les 3 boutons se partagent la largeur, comme dans votre `vue_flex.tsx`.

### ③ Le hook : [features/location/hooks.ts](../src/features/location/hooks.ts)

```ts
export function useLastPosition(watchId: string | undefined) {
  return useQuery({
    queryKey: locationKeys.last(watchId ?? 'none'),
    queryFn: watchId ? () => locationRepository.getLastPosition(watchId) : skipToken,
    refetchInterval: 60_000,
  });
}
```

`useQuery` vient de la bibliothèque **React Query**. Avec ce que vous connaissez (`useState` + `useEffect`), vous écririez à peu près ceci :

```js
function useLastPosition(watchId) {
  const [data, setData] = useState(undefined);
  const [isPending, setIsPending] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    locationRepository.getLastPosition(watchId)
      .then((position) => { setData(position); setIsPending(false); })
      .catch(() => { setIsError(true); setIsPending(false); });
  }, [watchId]);

  return { data, isPending, isError };
}
```

`useQuery` fait tout cela pour vous, et en plus :
- il garde le résultat en mémoire (`queryKey` est le nom de ce casier) : si deux écrans demandent la même position, une seule demande part ;
- il redemande la position toutes les 60 secondes (`refetchInterval`) ;
- il fournit `refetch()` pour le bouton « Réessayer ».

Un hook qui **modifie** des données (ajouter une zone, envoyer un message...) utilise `useMutation` au lieu de `useQuery`. Exemple dans le même fichier : `useClearLocationHistory`.

À retenir : dans un composant, `position.data` contient la donnée, `position.isPending` est vrai pendant le chargement, `position.isError` en cas d'erreur.

### ④ Le dépôt : [features/location/repository.ts](../src/features/location/repository.ts)

```ts
export interface LocationRepository {
  getLastPosition(watchId: string): Promise<Position | null>;
  getTrip(watchId: string, day?: string): Promise<Trip | null>;
  clearHistory(): Promise<void>;
}

export const locationRepository: LocationRepository = createMockLocationRepository();
```

C'est la liste des opérations possibles, comme un menu de restaurant. La dernière ligne dit : « aujourd'hui, c'est la cuisine simulée qui répond ». Plus tard, quand le vrai serveur existera, on changera **seulement cette ligne** pour une version qui appelle l'API. Les hooks et les écrans ne bougeront pas. (Détails dans [branchements.md](branchements.md).)

`Promise<...>` veut dire « la réponse arrivera plus tard ». C'est ce qui permet d'écrire `.then(...)` ou `await`.

### ⑤ La simulation : [repository.mock.ts](../src/features/location/repository.mock.ts)

```ts
getLastPosition: (watchId) =>
  simulate((db) => {
    const position = db.lastPositions.find((item) => item.watchId === watchId);
    return position ? positionSchema.parse(position) : null;
  }),
```

Vous connaissez ce code : c'est votre `trouverTache(liste, id)` avec `find()`.

- `simulate(...)` ([src/mocks/runtime.ts](../src/mocks/runtime.ts)) attend entre 300 et 800 ms pour imiter le réseau, puis donne accès aux fausses données (`db`). Dans le scénario `error`, il lance une erreur réseau à la place.
- `positionSchema.parse(position)` vérifie que la donnée a la bonne forme (voir la partie 7).

### ⑥ Les fausses données : [src/mocks/](../src/mocks/)

- [family.ts](../src/mocks/family.ts) : la famille (Maman, Papa, Tante Mireille), les montres de Nathan et Grâce, les contacts.
- [places.ts](../src/mocks/places.ts) : les lieux à Douala (maison, école).
- [trip.ts](../src/mocks/trip.ts) : le trajet de 6 h 58 à 7 h 42.
- [scenarios.ts](../src/mocks/scenarios.ts) : les variantes de test (`sos`, `offline`, `lowBattery`, `empty`, `error`). Chacune part des données normales et en modifie une partie.

**Règle du projet** : seuls les fichiers `repository.mock.ts` (et les tests) lisent `mocks/`. Un écran ne les importe jamais : il passe toujours par un hook.

---

## 4. Les briques partagées : [src/shared/ui/](../src/shared/ui/)

Tous les écrans utilisent les mêmes composants, écrits une seule fois. C'est l'idée de votre `TaskItem` réutilisé dans chaque section.

| Composant | Ce qu'il affiche |
|---|---|
| [AppText](../src/shared/ui/AppText.tsx) | un texte, avec `variant` (taille) et `color` |
| [Button](../src/shared/ui/Button.tsx) | un bouton, avec `variant` (primary, secondary, outline, danger, sos), `icon`, `size` |
| [IconButton](../src/shared/ui/IconButton.tsx) | un bouton rond avec seulement une icône |
| [Card](../src/shared/ui/Card.tsx) | une carte blanche arrondie |
| [Badge](../src/shared/ui/Badge.tsx) | une petite étiquette colorée (« En sécurité ») |
| [ListRow](../src/shared/ui/ListRow.tsx) | une ligne de liste (icône, titre, sous-titre, flèche) |
| [Toggle](../src/shared/ui/Toggle.tsx) | un interrupteur |
| [Field](../src/shared/ui/Field.tsx) | un champ de saisie avec son libellé et son erreur |
| [EmptyState](../src/shared/ui/EmptyState.tsx), [ErrorState](../src/shared/ui/ErrorState.tsx), [LoadingState](../src/shared/ui/LoadingState.tsx) | les états vide, erreur, chargement |

Pour voir tous ces composants sur un seul écran : en mode développement, ouvrez le **catalogue** (route `/catalog`, accessible depuis le menu de développement).

### Lire le composant Button

Ouvrez [Button.tsx](../src/shared/ui/Button.tsx). Vous y retrouvez votre `Pressable` de la séance 4 :

```tsx
<Pressable
  onPress={onPress}
  disabled={inactive}
  style={({ pressed }) => [
    styles.base,
    compact ? [styles.compact, { minHeight: tokens.minTouchTarget }] : null,
    { backgroundColor: look.background, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
  ]}
>
```

C'est le même `style={({ pressed }) => [styles.bouton, pressed && styles.boutonAppuye]}` que dans votre `TaskForm`. Ici, on baisse l'opacité quand le bouton est appuyé, et davantage s'il est désactivé.

Les props et leurs valeurs par défaut sont lues au début :

```tsx
export function Button({ label, onPress, variant = 'primary', fullWidth = true, size = 'regular', ... }: ButtonProps) {
```

`variant = 'primary'` veut dire : si on n'écrit pas `variant`, c'est `'primary'`.

Les couleurs de chaque variante sont dans l'objet `variants` en haut du fichier. Pour changer la couleur de tous les boutons « secondary » de l'application, c'est là.

`accessibilityLabel` est le texte lu par le lecteur d'écran (TalkBack sur Android) pour les personnes malvoyantes. Chaque bouton qui n'a qu'une icône doit en avoir un.

### Le thème : [src/shared/theme/](../src/shared/theme/)

| Fichier | Contenu | Exemple d'utilisation |
|---|---|---|
| [colors.ts](../src/shared/theme/colors.ts) | toutes les couleurs | `colors.primary` (= `#4F46E5`) |
| [spacing.ts](../src/shared/theme/spacing.ts) | les espacements | `spacing.sm` (= 8), `spacing.lg` (= 16) |
| [typography.ts](../src/shared/theme/typography.ts) | les styles de texte | `<AppText variant="caption">` (13 px) |
| [radius.ts](../src/shared/theme/radius.ts) | les arrondis | `radius.card` (= 16) |
| [platform.ts](../src/shared/theme/platform.ts) | les différences iOS / Android | `usePlatformTokens().buttonRadius` |

C'est votre `constants/theme.js` (`couleurs.primaire`, `espace.m`), en plus détaillé.

**Règles** : on n'écrit jamais une couleur `'#4F46E5'` directement dans un écran, on écrit `colors.primary`. Et on n'écrit jamais `Platform.OS === 'android'` dans un écran : on demande `usePlatformTokens()`. Ainsi, une modification dans `theme/` s'applique partout.

---

## 5. Les textes : `t('...')` et [fr.json](../src/shared/i18n/fr.json)

Aucun texte n'est écrit directement dans les composants. À la place :

```tsx
const { t } = useTranslation();
...
<Button label={t('mapTab.call')} />
```

`t('mapTab.call')` cherche la clé `call` dans la section `mapTab` de [fr.json](../src/shared/i18n/fr.json) :

```json
"mapTab": {
  "call": "Appeler",
  "message": "Message",
  "trips": "Trajets"
}
```

et la même clé dans [en.json](../src/shared/i18n/en.json) quand le téléphone est en anglais (`"call": "Call"`).

**Les textes avec une valeur variable** utilisent `{{...}}` :

```json
"inZone": "{{name}} est dans la zone {{zone}}"
```
```tsx
t('mapTab.inZone', { name: watch.childName, zone: zone.name })   // « Nathan est dans la zone École »
```

C'est le même principe que votre gabarit `` `${restantes} tâches à faire` ``.

**Pluriels** : une clé qui finit par `_one` / `_other` (ex. `minutesAgo_one` « il y a 1 min », `minutesAgo_other`) choisit la bonne forme selon `count`. C'est votre `const mot = restantes > 1 ? 'tâches' : 'tâche'`, fait automatiquement.

**Règle** : toute clé ajoutée dans `fr.json` doit aussi exister dans `en.json`, avec le même nom et les mêmes `{{variables}}`. Un test le vérifie ([translations.test.ts](../src/shared/i18n/__tests__/translations.test.ts)).

Astuce pour retrouver d'où vient un texte vu à l'écran : cherchez-le dans `fr.json` (`Ctrl+F`), notez sa clé (ex. `mapTab.trips`), puis cherchez cette clé dans tout le projet (`Ctrl+Maj+F`).

---

## 6. TypeScript : le minimum pour lire le code

TypeScript, c'est du JavaScript où l'on précise la nature des données. VS Code vérifie alors votre code pendant que vous tapez.

| Ce que vous lisez | Ce que ça veut dire |
|---|---|
| `label: string` | `label` est un texte |
| `battery: number` | un nombre |
| `online: boolean` | `true` ou `false` |
| `icon?: IconName` | le `?` : prop **facultative** (on peut ne pas la donner) |
| `variant: 'primary' \| 'secondary'` | une seule de ces valeurs, rien d'autre (`\|` = « ou ») |
| `watchId: string \| undefined` | un texte, ou rien |
| `onPress: () => void` | une fonction sans paramètre qui ne renvoie rien |
| `onCall: (watchId: string) => void` | une fonction qui reçoit un texte |
| `Watch[]` | un tableau de montres |
| `Promise<Position \| null>` | une position (ou `null`) qui arrivera plus tard |
| `interface ButtonProps { ... }` | la description d'un objet (ici, les props du bouton) |
| `import type { Watch } from ...` | on importe seulement le type, pas du code |
| `as const` | « ces valeurs ne changeront pas » |

Deux opérateurs JavaScript reviennent souvent :

| Opérateur | Exemple | Sens |
|---|---|---|
| `?.` | `watch?.id` | `watch.id`, ou `undefined` si `watch` n'existe pas (au lieu de planter) |
| `??` | `zones.data ?? []` | `zones.data`, ou `[]` s'il est `undefined` / `null` |

Si VS Code souligne du code en rouge, passez la souris dessus : le message dit quel type était attendu.

---

## 7. Les autres outils, en une phrase chacun

| Outil | Où | À quoi il sert | Ce que vous connaissez de proche |
|---|---|---|---|
| **expo-router** | [src/app/](../src/app/) | chaque fichier est un écran ; le nom du fichier est son adresse. `[alertId].tsx` = adresse variable (`/sos/abc`), `(tabs)` = groupe non visible dans l'adresse, `_layout.tsx` = cadre commun (onglets, pile) | votre `<Link href="/insta">` |
| **React Query** | `features/*/hooks.ts` | charger et modifier les données du « serveur » | `useState` + `useEffect` |
| **Zustand** | [src/store/appStore.ts](../src/store/appStore.ts), `features/auth/sessionStore.ts` | un état partagé par tous les écrans (l'enfant choisi, la session) | un `useState` placé « au-dessus » de toute l'application |
| **zod** | `features/*/schemas.ts` | vérifier qu'une donnée a la bonne forme (un champ texte non vide, un nombre entre 0 et 100...) | votre `validerTitre()` |
| **react-hook-form** | les formulaires (ex. [NewGeofenceForm.tsx](../src/features/geofences/components/NewGeofenceForm.tsx)) | gérer les champs, leurs erreurs et l'envoi | votre `TaskForm` avec `useState` pour le titre et l'erreur |
| **i18next** | [src/shared/i18n/](../src/shared/i18n/) | les textes en français et en anglais | — |
| **Jest** | les dossiers `__tests__/` | des tests automatiques qui vérifient que les écrans marchent | — |

Exemple Zustand, dans [appStore.ts](../src/store/appStore.ts) :

```ts
export const useAppStore = create<AppState>()((set) => ({
  selectedWatchId: null,
  selectWatch: (selectedWatchId) => set({ selectedWatchId }),
}));
```

Ressemble à :

```js
const [selectedWatchId, setSelectedWatchId] = useState(null);
```

sauf que n'importe quel écran peut lire `selectedWatchId` et le changer. Quand vous choisissez Grâce sur la carte, l'onglet Montre affiche aussi Grâce.

---

## 8. Recettes : modifier le code vous-même

Après chaque modification, vérifiez dans le terminal (dossier `lewoo-app`) :

```
npx tsc --noEmit     # les types sont corrects
npx expo lint        # les règles du projet sont respectées
npm test             # les tests passent
```

puis regardez le résultat sur le téléphone avec `npx expo start`.

### Changer un texte

1. Cherchez le texte dans [fr.json](../src/shared/i18n/fr.json). Exemple : `"trips": "Trajets"` dans `mapTab`.
2. Remplacez-le : `"trips": "Historique"`.
3. Faites la même chose dans [en.json](../src/shared/i18n/en.json) si besoin.
4. Lancez `npm test` : certains tests cherchent le texte exact à l'écran. Par exemple, [MapHomeView.test.tsx](../src/features/location/__tests__/MapHomeView.test.tsx) cherche un bouton nommé `'Trajets'`. Mettez le nouveau texte dans le test aussi.

### Changer une couleur

Dans [colors.ts](../src/shared/theme/colors.ts), changez la valeur. Exemple : `primary: '#4F46E5'`. Tous les boutons, onglets et liens indigo changent d'un coup.

Attention au contraste : le texte doit rester lisible (rapport d'au moins 4,5:1 avec son fond). Vous pouvez le vérifier sur un site comme « WebAIM Contrast Checker ».

### Changer la taille d'un texte

- **Pour tous les textes d'un même type** : changez `fontSize` et `lineHeight` dans [typography.ts](../src/shared/theme/typography.ts). Exemple : `button` (15 px) pour tous les boutons, `buttonSmall` (13 px) pour les boutons compacts de la carte. Gardez `lineHeight` environ 1,3 fois `fontSize`.
- **Pour un seul texte** : changez son `variant`, par exemple `<AppText variant="caption">` au lieu de `variant="body"`.

### Changer un espacement ou un style dans un écran

En bas de chaque composant se trouve un `StyleSheet.create({...})`, comme dans vos séances. Exemple dans [MapHomeView.tsx](../src/features/location/components/MapHomeView.tsx) : cherchez `actions:` pour l'espace entre les trois boutons. Utilisez les valeurs de `spacing` (`spacing.sm`, `spacing.md`...) plutôt que des nombres.

### Changer une fausse donnée

Dans [mocks/family.ts](../src/mocks/family.ts), fonction `buildNathanWatch` : changez `battery: 76` en `battery: 15`. Relancez l'application : la carte affiche l'icône de batterie faible en orange (seuil de 20 % dans `StatusPanel`).

Gardez les règles : pas de vrai numéro de téléphone (`+237 6•• •• 41 12`), pas de vraie adresse, pas de photo.

### Tester les différents cas (SOS, hors ligne, erreur...)

En mode développement, faites un **appui long sur la carte** : le menu de développement s'ouvre. Choisissez un scénario (`sos`, `offline`, `lowBattery`, `empty`, `error`). Toutes les données changent, et vous voyez comment chaque écran réagit.

### Changer une limite de la montre

Les limites (15 contacts, 3 zones, rayon minimum de 200 m, 30 caractères par message...) sont dans [capabilities.ts](../src/features/watches/capabilities.ts), à un seul endroit. Les écrans lisent `watch.capabilities`, jamais un nombre écrit en dur.

### Exercice : ajouter un bouton « Zones » sur la carte

Cet exercice reprend exactement ce que vous avez fait avec `onAjouter` à la séance 4.

1. **Le texte** : dans `fr.json`, section `mapTab` (cherchez `"mapTab": {`), ajoutez `"zones": "Zones"`. Dans `en.json`, même section, ajoutez `"zones": "Zones"`. N'oubliez pas la virgule à la fin de la ligne précédente.
2. **La prop** : dans [MapHomeView.tsx](../src/features/location/components/MapHomeView.tsx), ajoutez `onZones: () => void;` dans `MapHomeViewProps`.
3. **Le bouton** : dans `StatusPanel`, ajoutez `onZones` à la liste des props lues (`{ watch, position, zones, onCall, onMessage, onHistory, onZones }`). Puis ajoutez un 4ᵉ bouton dans `<View style={styles.actions}>` :
   ```tsx
   <Button label={t('mapTab.zones')} icon="shield-outline" variant="secondary" size="compact"
           fullWidth={false} style={styles.flex} onPress={onZones} />
   ```
4. **La navigation** : à ce stade, VS Code souligne `<MapHomeView` en rouge dans [position/index.tsx](../src/app/(tabs)/position/index.tsx), parce que la prop `onZones` manque. Ajoutez-la :
   ```tsx
   onZones={() => router.push('/position/zones')}
   ```
   (Les zones sont un écran de l'onglet Position, comme le bouton « Zones » du sélecteur en haut de la carte.)
5. Vérifiez avec `npx tsc --noEmit`, puis sur le téléphone. Avec 4 boutons, la ligne devient serrée sur un petit écran : c'est un bon moment pour essayer de modifier les styles.

Si l'exercice ne vous sert qu'à apprendre, annulez ensuite les changements (ou demandez-moi de le faire).

---

## 9. Les règles à ne pas casser

Ces règles sont dans [CLAUDE.md](../CLAUDE.md). La plupart sont vérifiées automatiquement par `npx expo lint` ou par les tests.

1. Un écran n'importe jamais `mocks/`. Il passe par un hook (`useWatches`, `useAlerts`...).
2. Un dossier de `features/` n'importe que l'`index.ts` d'un autre dossier (`'@/features/watches'`, pas `'@/features/watches/hooks'`).
3. Pas de texte écrit en dur : tout passe par `t('...')`, en français **et** en anglais.
4. Pas de couleur écrite en dur : `colors.xxx`.
5. Pas de `Platform.OS` dans les écrans : `usePlatformTokens()`.
6. Chaque écran gère chargement, erreur et vide.
7. Pas de `any` en TypeScript.
8. Aucune vraie donnée personnelle dans `mocks/`.
9. L'enfant voit toujours quand un appel ou une photo est en cours : jamais d'écoute discrète.

`@/` au début d'un import veut dire « depuis `src/` » : `'@/shared/ui'` = `src/shared/ui/index.ts`.

---

## 10. Quand quelque chose casse

| Symptôme | Que faire |
|---|---|
| Du rouge dans VS Code | passez la souris dessus et lisez le message (souvent : une prop manque ou a le mauvais type) |
| `npx tsc --noEmit` affiche des erreurs | chaque ligne donne le fichier, la ligne et le problème. Corrigez la première, relancez |
| `npm test` échoue | lisez le nom du test et la ligne `Expected / Received`. Souvent : un texte changé dans `fr.json` mais pas dans le test |
| L'écran affiche une clé (`mapTab.zones`) au lieu du texte | la clé n'existe pas dans `fr.json` ou est mal écrite |
| L'application affiche un écran rouge | lisez la première ligne du message et le fichier indiqué |
| Vous êtes perdu | `git diff` montre tout ce que vous avez changé ; `git checkout -- <fichier>` annule les changements d'un fichier |
