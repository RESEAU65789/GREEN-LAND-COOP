# Spécification de Sécurité Firestore — Messagerie Interne GREEN HAND COOP CA

## 1. Invariants de données et de confidentialité

1. **Liste fermée d'identifiants internes** : Seuls les 4 identifiants suivants authentifiés par mot de passe (`request.auth.token.firebase.sign_in_provider == 'password'`) sont autorisés à lire ou écrire dans la messagerie interne :
   - `directeur@greenhandcoopca.com`
   - `directrice@greenhandcoopca.com`
   - `assistante@greenhandcoopca.com`
   - `graphiste@greenhandcoopca.com`
2. **Zéro stockage de mot de passe** : Aucun mot de passe initial ou personnel n'est jamais enregistré dans Firestore ni dans le code source.
3. **Isolation des profils (`employeeProfiles/{userId}`)** : Seul le propriétaire (`request.auth.uid == userId`) peut lire ou créer son profil ou passer `passwordChanged` de `false` à `true`. Aucun utilisateur ne peut lister les profils ni réinitialiser `passwordChanged` à `false`.
4. **Isolation stricte des conversations privées à deux (`conversations/{conversationId}`)** :
   - Chaque conversation relie exactement 2 identifiants distincts triés par ordre alphabétique (`participantEmails.size() == 2`).
   - L'identifiant du document (`conversationId`) doit suivre le format canonique et sûr (`^[a-z]+__[a-z]+$`).
   - Un collaborateur ne peut lire (`get` / `list`), créer ou mettre à jour une conversation que si son propre `request.auth.token.email` figure dans `participantEmails`. Un 3e collaborateur reçoit `PERMISSION_DENIED`.
5. **Contrôle maître sur les messages (`conversations/{conversationId}/messages/{messageId}`)** :
   - Lecture et création autorisées uniquement si `request.auth.token.email` figure dans `participantEmails` de la conversation parente (`get(...)` / `getAfter(...)`).
   - Immutabilité des messages : aucune modification (`update`) ni suppression (`delete`) de message n'est autorisée depuis le client.
6. **Intégrité temporelle & anti-usurpation** : `createdAt == request.time`, `updatedAt == request.time`, `lastMessageAt == request.time`, et `senderUid == request.auth.uid` / `senderEmail == request.auth.token.email`.

## 2. Les 12 charges utiles adverses (« Dirty Dozen »)

1. **Accès non autorisé (compte externe)** : Connexion avec `intrus@gmail.com` tentant de lire `conversations`. -> `PERMISSION_DENIED`.
2. **Usurpation de fournisseur sans mot de passe** : Jeton anonyme ou sans `sign_in_provider == 'password'` tentant d'écrire un profil. -> `PERMISSION_DENIED`.
3. **Lecture transversale de profil PII** : `assistante@greenhandcoopca.com` tentant de lire `employeeProfiles/{uidDirecteur}` ou de lister `employeeProfiles`. -> `PERMISSION_DENIED`.
4. **Champ fantôme (« Shadow Update »)** : Mise à jour de `employeeProfiles/{uid}` injectant `{ passwordChanged: true, isAdmin: true }`. -> `PERMISSION_DENIED`.
5. **Rétrogradation de statut mot de passe** : Tentative de repasser `passwordChanged` de `true` à `false`. -> `PERMISSION_DENIED`.
6. **Lecture d'une conversation tierce (espionnage)** : `graphiste@greenhandcoopca.com` tentant de lire `conversations/directeur__directrice` ou ses messages. -> `PERMISSION_DENIED`.
7. **Listage global sans filtre (`allow list` hijack)** : Requête `collection('conversations')` sans filtre participant par un utilisateur cherchant à lister toutes les conversations. -> `PERMISSION_DENIED`.
8. **Empoisonnement d'ID (`Path Variable Poisoning`)** : Création de conversation avec un ID de 1 500 caractères ou hors motif `slug__slug`. -> `PERMISSION_DENIED`.
9. **Conversation à 1 ou 3 personnes / auto-conversation** : Création de `conversations` avec `participantEmails` de taille 3 ou contenant deux fois le même e-mail. -> `PERMISSION_DENIED`.
10. **Usurpation d'expéditeur (`Identity Spoofing`)** : `assistante@greenhandcoopca.com` envoyant un message avec `senderEmail: 'directeur@greenhandcoopca.com'`. -> `PERMISSION_DENIED`.
11. **Falsification d'horodatage (`Clock Manipulation`)** : Envoi d'un message avec un `createdAt` client antidaté au lieu de `serverTimestamp()`. -> `PERMISSION_DENIED`.
12. **Épuisement / dépassement de taille (`Resource Poisoning`)** : Envoi d'un message de plus de 2 000 caractères ou modification d'un message existant. -> `PERMISSION_DENIED`.
13. **Vol ou écriture de jeton FCM tiers (`PushDevice Hijack`)** : `graphiste@greenhandcoopca.com` tentant de lire ou d'écrire `employeeProfiles/{uidDirecteur}/pushDevices/dev1`. -> `PERMISSION_DENIED`.
14. **Isolation stricte des jetons de notification (`employeeProfiles/{userId}/pushDevices/{deviceId}`)** : Seul le propriétaire (`request.auth.uid == userId`) peut lire, créer, mettre à jour ou supprimer ses propres jetons FCM Web Push et préférences sonores.
