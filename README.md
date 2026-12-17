# AnimeVerse

Application React Native (Expo) pour découvrir des animes, gérer sa watchlist et donner son avis. Fonctionne sur le web et sur Expo Go.

## Parties

- **A · Catalogue** : API Kitsu, filtres, animes ajoutés.
- **B · Navigation et compte** : connexion, fiche, watchlist, admin.
- **C · Données partagées** : Context, Mes avis, avis.

## Lancer le projet

1. Installer les dépendances :
   ```bash
   npm install
   ```
2. Créer un projet Firebase : activer **Authentication → E-mail/Mot de passe**, créer **Firestore**, puis coller le contenu de `firestore.rules` dans **Firestore → Règles** et publier.
3. Copier `.env.example` en `.env` et le remplir avec la config Web du projet Firebase (**Paramètres du projet → Vos applications**).
4. Lancer :
   ```bash
   npx expo start -c
   ```
   Scanner le QR code avec Expo Go, ou appuyer sur `w` pour le web.

## Fonctionnalités

- Inscription, connexion, déconnexion par e-mail.
- Catalogue Kitsu avec recherche, filtre par format et « Charger plus » ; grille sur ordinateur, liste sur téléphone.
- Fiche d'un anime avec synopsis, watchlist et avis.
- Ajout de ses propres animes au catalogue.
- Watchlist avec 4 statuts (À voir, En cours, Terminé, Abandonné), recherche et filtres.
- Avis de 1 à 5 étoiles ; onglet « Mes avis » regroupé par note.
- Mode admin : supprimer un anime ajouté ou un avis, masquer / réafficher un anime Kitsu.

## Écrans

| URL | Écran |
| --- | --- |
| `/sign-in`, `/sign-up` | Connexion, inscription |
| `/` | Accueil (catalogue) |
| `/watchlist` | Ma watchlist |
| `/reviews` | Mes avis |
| `/account` | Compte |
| `/anime/[id]` | Fiche d'un anime |
| `/add` | Ajouter un anime |
| autre | Page introuvable |

## API et Firebase

**API publique :** [Kitsu](https://kitsu.docs.apiary.io/) (`https://kitsu.app/api/edge/anime`), sans clé.

| Collection | Id du document | Champs |
| --- | --- | --- |
| `customAnimes` (CRUD A) | timestamp | `title`, `format`, `synopsis`, `imageUrl`, `genres`, `episodes`, `score`, `createdBy`, `createdAt` |
| `watchlist` (CRUD B) | `uid_idAnime` | `IdUser`, `IdJikan`, `status`, `title`, `imageUrl`, `addDate` |
| `reviews` (CRUD C) | `uid_animeId` | `userId`, `author`, `animeId`, `title`, `score`, `comment`, `createdAt` |
| `admins` | uid | `role` |
| `hiddenAnimes` | id Kitsu | `animeId`, `title`, `hiddenBy`, `hiddenAt` |

Pour devenir admin : créer dans `admins` un document dont l'id est son UID.

## useFocusEffect

Les onglets restent en mémoire quand on en change, donc un `useEffect` ne se relance pas. `useFocusEffect` recharge les données à chaque retour sur l'écran : la watchlist (Accueil et Watchlist), les avis (Mes avis) et les animes masqués (Compte), pour afficher ce qui a été modifié depuis une fiche.

## Bonus

- Mode administrateur.
- Session conservée entre deux lancements (AsyncStorage).

## Usage de l'IA

Nous avons utilisé l'IA (Claude, d'Anthropic) tout au long du projet comme aide pour construire l'application : conception de l'architecture, écriture et correction du code, intégration de Firebase, résolution de bugs et de conflits Git, et rédaction de la documentation. Tout le code a été relu, testé sur le web et sur Expo Go.
