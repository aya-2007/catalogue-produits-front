# Catalogue Produits — Front-end

## Description

Application web de gestion d'un catalogue de produits développée avec React et Vite, connectée à une API REST Node.js, Express et MongoDB.

## Technologies utilisées

- React
- Vite
- React Router
- JavaScript
- CSS
- JWT
- Vitest

## Fonctionnalités

- Affichage du catalogue de produits.
- Recherche, filtrage, tri et pagination.
- Consultation des détails d'un produit.
- Inscription et authentification des utilisateurs.
- Gestion du panier et des commandes.
- Consultation de l'historique des commandes.
- Espace administrateur : ajout, modification et suppression des produits.
- Protection des routes selon le rôle de l'utilisateur.

## Installation

Cloner le dépôt :

```bash
git clone https://github.com/aya-2007/catalogue-produits-front.git
cd catalogue-produits-front
npm install
```

## Configuration

Créer un fichier .env à partir du fichier .env.example.

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Le serveur Back-end doit être démarré avant d'utiliser l'application.

## Lancement

```bash
npm run dev
```

Application accessible sur : http://localhost:5173

## Tests

```bash
npm test -- --run
```

Les tests automatisés vérifient les appels API, la protection des routes et l'affichage du catalogue.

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
├── index.css
└── main.jsx
```

## Sécurité

L'authentification repose sur un jeton JWT. Les routes protégées nécessitent une connexion et l'espace administrateur est réservé aux utilisateurs ayant le rôle admin.

## Dépôt Back-end

https://github.com/aya-2007/catalogue-produits-api

## Projet académique

TP Catalogue Produits — Partie 2 : intégration Front-end et Back-end.