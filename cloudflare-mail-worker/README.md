# Messagerie Professionnelle GREEN HAND — Configuration 100 % Cloudflare + Resend (sans Firebase)

Ce dossier contient le Worker Cloudflare (`greenhand-mail-worker`) qui gère **toute** la messagerie de `greenhandcoopca.com` sans Firebase :

- **Base de données** : **Cloudflare D1** (SQLite intégré à Cloudflare) pour les comptes employés et les e-mails.
- **Authentification** : mots de passe chiffrés (`PBKDF2-SHA256`) dans D1 + sessions signées (`HMAC-SHA256`).
- **Réception réelle** : **Cloudflare Email Routing** (`email()`) → enregistrement automatique dans D1 et R2.
- **Envoi réel** : **Resend** (`POST /api/mail/send`) → sauvegarde dans `Messages envoyés`.
- **Boîtes gérées** :
  - `directeur@greenhandcoopca.com` (privée, administrateur d'équipe)
  - `directrice@greenhandcoopca.com` (privée, administrateur d'équipe)
  - `assistante@greenhandcoopca.com` (privée)
  - `graphiste@greenhandcoopca.com` (privée)
  - `contact@greenhandcoopca.com` (boîte officielle de l'entreprise, partagée avec les 4 postes autorisés)

---

## Étape 1 — Créer la base Cloudflare D1 (remplace Firebase)

Dans un terminal, depuis ce dossier :

```bash
cd cloudflare-mail-worker
npm install
npx wrangler login
npx wrangler d1 create greenhand-mail-db
```

Copiez le `database_id` affiché dans `cloudflare-mail-worker/wrangler.toml` (remplacez `VOTRE_DATABASE_ID`), puis créez les tables :

```bash
npx wrangler d1 execute greenhand-mail-db --remote --file=./schema.sql
```

*(Optionnel mais recommandé pour les pièces jointes > 150 Ko jusqu'à 5 Mo)* :

```bash
npx wrangler r2 bucket create greenhand-mail-attachments
```

Puis décommentez le bloc `[[r2_buckets]]` dans `cloudflare-mail-worker/wrangler.toml`.

---

## Étape 2 — Configurer Resend (envoi réel & DKIM / SPF)

1. Créez un compte gratuit sur **Resend** (`https://resend.com`).
2. Ajoutez le domaine **`greenhandcoopca.com`** dans **Domains → Add Domain**.
3. Ajoutez dans **Cloudflare → DNS → Enregistrements** les enregistrements **DKIM** (`TXT` sur `resend._domainkey`) et **SPF** (`TXT`/`MX` sur `send`) fournis par Resend.
   > **Important :** Conservez les enregistrements `MX` principaux de **Cloudflare Email Routing** sur `@` (`greenhandcoopca.com`) pour la réception.
4. Créez une clé API (**API Keys → Create API Key**) pour `greenhandcoopca.com`.

---

## Étape 3 — Ajouter les secrets et déployer le Worker

```bash
npx wrangler secret put RESEND_API_KEY
# Collez votre clé Resend (re_...)

npx wrangler secret put SESSION_SECRET
# Saisissez une phrase secrète longue et aléatoire (ex: 40+ caractères)

# Optionnel : code secret pour protéger la toute première activation d'un compte
# npx wrangler secret put ADMIN_SETUP_CODE

npm run deploy
```

Notez l'URL affichée à la fin (ex. `https://greenhand-mail-worker.<votre-compte>.workers.dev`).

---

## Étape 4 — Activer Cloudflare Email Routing & DMARC

1. Dans **Cloudflare → E-mail → Email Routing**, activez **Email Routing** (ajoute les **MX** et **SPF** de réception).
2. Créez les 5 règles de routage vers **Envoyer à un Worker** → `greenhand-mail-worker` :
   - `directeur@greenhandcoopca.com`
   - `directrice@greenhandcoopca.com`
   - `assistante@greenhandcoopca.com`
   - `graphiste@greenhandcoopca.com`
   - `contact@greenhandcoopca.com`
3. Dans **Cloudflare → DNS**, ajoutez l'enregistrement `TXT` `_dmarc` :
   `v=DMARC1; p=quarantine; rua=mailto:contact@greenhandcoopca.com; fo=1`

---

## Étape 5 — Relier le site web et activer les 4 comptes

1. Dans votre projet Cloudflare du site principal (`coopérative de terres vertes`), ajoutez la variable de build :
   - **`VITE_MAIL_API_URL`** = `https://greenhand-mail-worker.<votre-compte>.workers.dev`
   *(ou configurez une route `greenhandcoopca.com/api/mail/*` vers `greenhand-mail-worker`)*
2. Redéployez le site.
3. Ouvrez **Espace interne** sur le site → cliquez sur **Première installation** pour activer le premier compte (`directeur@greenhandcoopca.com` ou `directrice@greenhandcoopca.com`), puis utilisez **Accès équipe** à l'intérieur de la messagerie pour définir le mot de passe provisoire des 3 autres postes.
