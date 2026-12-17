/**
 * Phase 0 TDD Security Specification Verification Matrix
 * Vérifie que les 12 scénarios adverses (« Dirty Dozen ») sont rejetés (PERMISSION_DENIED)
 * par firestore.rules. Exécutable avec @firebase/rules-unit-testing lorsqu'un émulateur Firestore est actif.
 */
export const DIRTY_DOZEN_SECURITY_CASES = [
  {
    id: 1,
    name: 'External account blocked from conversations',
    actorEmail: 'intrus@gmail.com',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-password provider rejected',
    provider: 'anonymous',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user PII profile read denied',
    actorEmail: 'assistante@greenhandcoopca.com',
    targetPath: 'employeeProfiles/directeurUid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on employeeProfiles rejected',
    payload: { passwordChanged: true, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'PasswordChanged downgrade true -> false rejected',
    payload: { passwordChanged: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Third-party employee reading private 1-to-1 conversation rejected',
    actorEmail: 'graphiste@greenhandcoopca.com',
    targetPath: 'conversations/directeur__directrice/messages/msg1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unfiltered list query on conversations rejected',
    operation: 'LIST',
    targetPath: 'conversations',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Oversized or malformed conversationId rejected',
    targetPath: `conversations/${'a'.repeat(500)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-2-participant or duplicate participantEmails rejected',
    payload: {
      participantEmails: [
        'directeur@greenhandcoopca.com',
        'directeur@greenhandcoopca.com',
      ],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Message sender spoofing rejected',
    actorEmail: 'assistante@greenhandcoopca.com',
    payload: { senderEmail: 'directeur@greenhandcoopca.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated client createdAt rejected',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Oversized message text (>2000 chars) and message update rejected',
    payload: { text: 'x'.repeat(2005) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Cross-user pushDevices FCM token read/write rejected',
    actorEmail: 'graphiste@greenhandcoopca.com',
    targetPath: 'employeeProfiles/directeurUid/pushDevices/browser1',
    expected: 'PERMISSION_DENIED',
  },
] as const;
