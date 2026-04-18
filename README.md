# Eventflow

Plateforme de gestion et de vente de billets d'événements pour l'Afrique de l'Ouest. Eventflow permet aux organisateurs de créer et gérer leurs événements, aux participants d'acheter des billets en ligne, et aux agents de valider les entrées via scanner QR.

## Fonctionnalités

- **Catalogue public** — liste des événements avec recherche et filtre par catégorie
- **Page événement** — détails complets, sélection de billets et ajout au panier
- **Panier & Paiement** — paiement via FeexPay (Mobile Money)
- **Tickets numériques** — envoi par e-mail avec code QR, téléchargement PDF
- **Dashboard organisateur** — création/édition d'événements, types de billets, statistiques, commandes
- **Scanner de billets** — validation QR en temps réel via caméra ou saisie manuelle
- **Admin** — gestion des utilisateurs, approbation des organisateurs, supervision des commandes

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Langage | TypeScript |
| Base de données | [Supabase](https://supabase.com) (PostgreSQL) |
| Authentification | Supabase Auth |
| Paiement | [FeexPay](https://feexpay.me) |
| E-mails | [Resend](https://resend.com) |
| UI | [shadcn/ui](https://ui.shadcn.com) + Tailwind CSS |
| Icônes | [Heroicons](https://heroicons.com) |
| PDF | @react-pdf/renderer |
| QR Code | html5-qrcode + qrcode |
| État global | Zustand |

## Prérequis

- [Node.js](https://nodejs.org) 20 ou supérieur
- Compte [Supabase](https://supabase.com) (gratuit)
- Compte [FeexPay](https://feexpay.me) (pour les paiements)
- Compte [Resend](https://resend.com) (pour les e-mails, gratuit jusqu'à 3 000/mois)

## Installation

### 1. Cloner le dépôt

```bash
git clone <url-du-repo> eventflow
cd eventflow
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Copier le fichier exemple et renseigner les valeurs :

```bash
cp .env.local.example .env.local
```

Voir la section [Variables d'environnement](#variables-denvironnement) ci-dessous pour les détails.

### 4. Créer le projet Supabase et appliquer le schéma

1. Créer un nouveau projet sur [app.supabase.com](https://app.supabase.com)
2. Dans l'éditeur SQL de Supabase, exécuter le contenu du fichier :

```
supabase/migrations/00001_initial_schema.sql
```

Ce script crée toutes les tables, les politiques RLS, les fonctions et les triggers nécessaires.

### 5. Configurer le bucket de stockage Supabase

Dans votre projet Supabase, aller dans **Storage** et créer un bucket nommé `covers` :

- Cocher **Public bucket** pour permettre l'affichage public des images
- Optionnel : définir une taille maximale de fichier (ex: 5 Mo)

### 6. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) dans le navigateur.

## Variables d'environnement

| Variable | Description | Où la trouver |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de votre projet Supabase | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique anonyme Supabase | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service Supabase (accès complet) | Supabase → Settings → API |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'application | `http://localhost:3000` en dev, URL Vercel en prod |
| `FEEXPAY_API_KEY` | Clé API FeexPay | Dashboard FeexPay → API Keys |
| `FEEXPAY_WEBHOOK_SECRET` | Secret pour valider les webhooks FeexPay | Dashboard FeexPay → Webhooks |
| `RESEND_API_KEY` | Clé API Resend pour l'envoi d'e-mails | [resend.com/api-keys](https://resend.com/api-keys) |

> **Important :** `SUPABASE_SERVICE_ROLE_KEY` doit rester strictement côté serveur. Ne jamais l'exposer côté client.

## Structure du projet

```
.
├── app/
│   ├── (public)/          # Pages publiques (catalogue, événement, panier, paiement)
│   ├── (auth)/            # Pages d'authentification (connexion, inscription)
│   ├── (organizer)/       # Dashboard organisateur (protégé)
│   ├── (admin)/           # Interface admin (protégé)
│   └── api/               # Routes API (webhooks, PDF, check-in)
├── components/
│   ├── ui/                # Composants shadcn/ui
│   ├── public/            # Composants du catalogue public
│   ├── dashboard/         # Composants du dashboard organisateur
│   └── admin/             # Composants de l'interface admin
├── lib/
│   ├── actions/           # Server Actions Next.js
│   ├── queries/           # Requêtes Supabase côté serveur
│   ├── stores/            # Stores Zustand (panier)
│   ├── email/             # Templates et envoi d'e-mails
│   ├── pdf/               # Génération de PDF billets
│   └── supabase/          # Clients Supabase (server, client, admin)
├── types/
│   └── database.ts        # Types TypeScript du schéma Supabase
└── supabase/
    └── migrations/        # Scripts SQL de migration
```

## Captures d'écran

> _À compléter après déploiement_

## Déploiement

Le déploiement recommandé est sur **Vercel** :

1. Importer le dépôt sur [vercel.com](https://vercel.com/new)
2. Renseigner toutes les variables d'environnement dans les paramètres du projet
3. Configurer l'URL du webhook FeexPay : `https://votre-domaine.vercel.app/api/feexpay/webhook`
4. Déployer

> Assurer-vous que `NEXT_PUBLIC_APP_URL` pointe vers votre URL de production pour la génération des QR codes.

## Commandes disponibles

```bash
npm run dev      # Serveur de développement
npm run build    # Build de production
npm run start    # Démarrer le build de production
npm run lint     # Vérification ESLint
```
