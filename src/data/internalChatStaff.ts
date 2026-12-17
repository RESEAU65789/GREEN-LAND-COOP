export type StaffSlug = 'directeur' | 'directrice' | 'assistante' | 'graphiste';
export type StaffRoleLabel = 'Directeur' | 'Directrice' | 'Assistante' | 'Graphiste';

export const PRIMARY_DOMAIN = 'greenhandcoopca.com';

export interface StaffMember {
  slug: StaffSlug;
  email: string;
  roleLabel: StaffRoleLabel;
  department: string;
  initials: string;
  personalDomain: string;
}

export const INTERNAL_STAFF: StaffMember[] = [
  {
    slug: 'directeur',
    email: 'directeur@greenhandcoopca.com',
    roleLabel: 'Directeur',
    department: 'Direction générale',
    initials: 'DR',
    personalDomain: `directeur.${PRIMARY_DOMAIN}`,
  },
  {
    slug: 'directrice',
    email: 'directrice@greenhandcoopca.com',
    roleLabel: 'Directrice',
    department: 'Direction',
    initials: 'DC',
    personalDomain: `directrice.${PRIMARY_DOMAIN}`,
  },
  {
    slug: 'assistante',
    email: 'assistante@greenhandcoopca.com',
    roleLabel: 'Assistante',
    department: 'Coordination & secrétariat',
    initials: 'AS',
    personalDomain: `assistante.${PRIMARY_DOMAIN}`,
  },
  {
    slug: 'graphiste',
    email: 'graphiste@greenhandcoopca.com',
    roleLabel: 'Graphiste',
    department: 'Création & communication',
    initials: 'GR',
    personalDomain: `graphiste.${PRIMARY_DOMAIN}`,
  },
];

export const ALLOWED_STAFF_EMAILS = INTERNAL_STAFF.map((member) => member.email);

export function normalizeLoginEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

export function isAuthorizedStaffEmail(email: string | null | undefined): boolean {
  const normalized = normalizeLoginEmail(email);
  return ALLOWED_STAFF_EMAILS.includes(normalized);
}

export function getStaffByEmail(email: string | null | undefined): StaffMember | undefined {
  const normalized = normalizeLoginEmail(email);
  return INTERNAL_STAFF.find((member) => member.email === normalized);
}

export function getStaffBySlug(slug: string | null | undefined): StaffMember | undefined {
  const normalized = (slug ?? '').trim().toLowerCase();
  return INTERNAL_STAFF.find((member) => member.slug === normalized);
}

export function getStaffFromHostname(hostname: string | null | undefined): StaffMember | undefined {
  const host = (hostname ?? '').trim().toLowerCase();
  return INTERNAL_STAFF.find((member) => member.personalDomain === host);
}

export function isProductionGreenhandHost(hostname: string | null | undefined): boolean {
  const host = (hostname ?? '').trim().toLowerCase();
  return (
    host === PRIMARY_DOMAIN ||
    host === `www.${PRIMARY_DOMAIN}` ||
    host.endsWith(`.${PRIMARY_DOMAIN}`)
  );
}

export function buildPersonalSubdomainUrl(
  staff: StaffMember,
  peerSlug?: StaffSlug | string | null,
): string {
  const search = peerSlug ? `?chat=${encodeURIComponent(peerSlug)}` : '';
  return `https://${staff.personalDomain}/${search}#chat-interne`;
}

export interface PrivateConversationMeta {
  conversationId: string;
  participantEmails: [string, string];
  participantSlugs: [StaffSlug, StaffSlug];
}

export function buildPrivateConversationMeta(
  emailA: string,
  emailB: string,
): PrivateConversationMeta {
  const staffA = getStaffByEmail(emailA);
  const staffB = getStaffByEmail(emailB);

  if (!staffA || !staffB || staffA.email === staffB.email) {
    throw new Error('Participants invalides pour la conversation privée.');
  }

  const ordered = [staffA, staffB].sort((a, b) => (a.email < b.email ? -1 : 1));
  return {
    conversationId: `${ordered[0].slug}__${ordered[1].slug}`,
    participantEmails: [ordered[0].email, ordered[1].email],
    participantSlugs: [ordered[0].slug, ordered[1].slug],
  };
}

export const OFFICIAL_COMPANY_MAILBOX = 'contact@greenhandcoopca.com';

export function formatChatTimestamp(date: Date | null): string {
  if (!date) return 'Envoi...';

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfToday.getDate() - 1);

  const timePart = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

  if (date >= startOfToday) {
    return `Aujourd’hui · ${timePart}`;
  }
  if (date >= startOfYesterday) {
    return `Hier · ${timePart}`;
  }

  const datePart = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  }).format(date);

  return `${datePart} · ${timePart}`;
}

export function formatMailDateTime(date: Date | null): string {
  if (!date) return 'En cours...';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
