# Catalogue de Produits — Frontend (Parties 2 et 3)

## Description

Application web de gestion d'un catalogue de produits développée avec React et Vite, connectée à une API REST sécurisée avec Node.js, Express et MongoDB.

## Technologies utilisées

- React
- Vite
- React Router
- JavaScript
- CSS
- JWT
- Recharts
- Vitest et React Testing Library

## Fonctionnalités

### Espace utilisateur

- Affichage du catalogue de produits.
- Recherche, tri et pagination.
- Filtres par catégorie, prix et disponibilité.
- Consultation des détails d'un produit.
- Affichage de la note moyenne et du nombre d'avis.
- Ajout d'un avis avec une note et un commentaire.
- Pagination des avis avec le bouton « Charger plus ».
- Ajout et retrait des produits favoris.
- Consultation de la liste des favoris.
- Inscription et connexion.
- Gestion du panier et des commandes.
- Consultation de l'historique des commandes.

### Espace administrateur

- Ajout et modification des produits.
- Suppression logique des produits (Soft Delete).
- Tableau de bord des statistiques.
- Affichage des cinq meilleurs clients.
- Graphique du chiffre d'affaires par catégorie.
- Graphique du chiffre d'affaires mensuel.

## Installation

```bash
git clone https://github.com/aya-2007/catalogue-produits-front.git
cd catalogue-produits-front
npm install
```

## Configuration

Créer le fichier `.env` à partir de `.env.example`.

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Le serveur backend et MongoDB doivent être démarrés avant d'utiliser l'application.

## Lancement

```bash
npm run dev
```

Application accessible sur : http://localhost:5173

## Routes principales

| Route | Description | Accès |
|---|---|---|
| / | Page d'accueil | Public |
| /produits | Catalogue | Public |
| /produits/:id | Détails et avis | Public |
| /login | Authentification | Public |
| /favoris | Produits favoris | Connecté |
| /admin | Gestion des produits | Admin |
| /admin/stats | Tableau de bord | Admin |

## Sécurité

L'authentification repose sur un jeton JWT conservé en mémoire et un Refresh Token géré par un cookie HttpOnly.

Les routes protégées nécessitent une connexion. L'espace administrateur est réservé aux utilisateurs ayant le rôle admin.

Les autorisations sont également vérifiées par le backend.

## Tests automatisés

```bash
npm test -- --run
```

Les tests vérifient :

- Les appels à l'API.
- L'affichage du catalogue.
- La protection des routes.
- L'affichage et l'envoi des avis.
- L'ajout et le retrait des favoris.
- Les restrictions d'accès aux statistiques.

### Résultats

| Indicateur | Résultat |
|---|---:|
| Fichiers de tests | 7/7 |
| Tests réussis | 20/20 |
| Tests échoués | 0 |
| Taux de réussite | 100 % |
| Durée observée | 3,29 secondes |

## Structure du projet

```text
src/
├── assets/
├── components/
├── context/
├── pages/
├── services/
├── test/
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Dépôt backend

https://github.com/aya-2007/catalogue-produits-api

## Projet académique

Catalogue de produits Full Stack — Parties 2 et 3.

Intégration Frontend et Backend, sécurité, gestion avancée des données et optimisation des performances.