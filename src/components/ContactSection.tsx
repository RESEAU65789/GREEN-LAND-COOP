import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, Check, CheckCircle2, Copy, Mail, Phone, Send } from 'lucide-react';
import { CONTACT_INFO, SPICE_JARS } from '../data/greenlandContent';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { notifyPublicInquiryPush } from '../lib/pushNotifications';
import { BotanicalStemAccent } from './BotanicalStemAccent';

interface ContactSectionProps {
  preselectedTopic: string;
}

type InquiryCategory = 'client' | 'prospect' | 'fournisseur' | 'partenaire' | 'commande' | 'autre';

interface FormState {
  fullName: string;
  organization: string;
  email: string;
  category: InquiryCategory;
  topic: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  message?: string;
  submit?: string;
}

export function ContactSection({ preselectedTopic }: ContactSectionProps) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    organization: '',
    email: '',
    category: 'client',
    topic: preselectedTopic || 'Informations générales sur Green Hand COOP CA',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedTopic) {
      setForm((prev) => ({
        ...prev,
        category: 'commande',
        topic: preselectedTopic,
      }));
      setSubmittedData(null);
    }
  }, [preselectedTopic]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isFullNameValid = form.fullName.trim().length >= 2;
  const isEmailValid = emailPattern.test(form.email.trim());
  const isMessageValid = form.message.trim().length >= 10;

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!isFullNameValid) {
      nextErrors.fullName = 'Veuillez indiquer votre nom complet.';
    }
    if (!isEmailValid) {
      nextErrors.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (!isMessageValid) {
      nextErrors.message = 'Veuillez préciser votre demande (au moins 10 caractères).';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const inquiryRef = doc(collection(db, 'publicInquiries'));
    const path = `publicInquiries/${inquiryRef.id}`;
    try {
      await setDoc(inquiryRef, {
        mailboxAddress: CONTACT_INFO.email,
        channel: 'site_form',
        fullName: form.fullName.trim().slice(0, 120),
        organization: form.organization.trim().slice(0, 120),
        senderEmail: form.email.trim().toLowerCase().slice(0, 160),
        topic: (form.topic.trim() || 'Informations générales sur Green Hand COOP CA').slice(0, 160),
        message: form.message.trim().slice(0, 5000),
        category: form.category,
        triageStatus: 'nouveau',
        assignedToEmail: '',
        assignedToRole: '',
        isImportant: false,
        isRead: false,
        replySummary: '',
        repliedByEmail: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedData({ ...form });
      void notifyPublicInquiryPush({
        inquiryId: inquiryRef.id,
        fullName: form.fullName.trim().slice(0, 100),
        topic: (form.topic.trim() || 'Informations générales sur Green Hand COOP CA').slice(0, 140),
        preview: form.message.trim().slice(0, 180),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        // Logged structurally by handleFirestoreError
      }
      setErrors({
        submit:
          'L’enregistrement en ligne est momentanément indisponible. Vous pouvez nous écrire directement à contact@greenhandcoopca.com.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const buildMailtoHref = (data: FormState) => {
    const subject = encodeURIComponent(`[GREEN HAND COOP CA] ${data.topic} — ${data.fullName}`);
    const bodyLines = [
      `Nom : ${data.fullName}`,
      data.organization ? `Entreprise / Organisation : ${data.organization}` : '',
      `Profil : ${data.category}`,
      `E-mail de réponse : ${data.email}`,
      `Objet : ${data.topic}`,
      '',
      'Message :',
      data.message,
    ].filter(Boolean);
    return `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${encodeURIComponent(
      bodyLines.join('\n')
    )}`;
  };

  return (
    <section
      id="contact"
      className="bg-gradient-to-b from-[#0E3F1E] via-[#0B3318] to-[#082312] py-16 text-white sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
            Contact & Informations
          </p>
          <h2
            className="mt-2.5 font-display text-balance font-bold tracking-tight text-white"
            style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.55rem)', lineHeight: 1.15 }}
          >
            Échangez avec l’équipe Green Hand COOP CA
          </h2>
          <BotanicalStemAccent variant="dark" className="mt-3" />
          <p className="mt-3 text-sm leading-relaxed text-[#EDF3E8]/85 sm:text-base">
            Contactez-nous par e-mail, téléphone ou via le formulaire pour toute demande
            d’information ou de commande.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: Coordinates & Direct Email CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-3xl border border-[#59A92C]/30 bg-[#134A25] p-8 text-white shadow-lg sm:p-10 lg:col-span-5"
          >
            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                Coordonnées de l’entreprise
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#EDF3E8]/80">
                Notre équipe reste à votre écoute par e-mail ou par téléphone pour toute demande
                d’information, de commande ou de partenariat.
              </p>

              <div className="mt-8 space-y-4">
                {/* Email */}
                <div className="rounded-2xl border border-white/10 bg-[#165229] p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Adresse e-mail</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="text-base font-semibold text-white underline decoration-[#CBE86B]/50 underline-offset-4 transition-colors hover:text-[#CBE86B] sm:text-lg"
                    >
                      {CONTACT_INFO.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-[#0E3F1E]/60 px-3 py-1 text-xs font-medium text-[#EDF3E8] transition-colors hover:border-white/50 hover:bg-[#0E3F1E]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Phones */}
                <div className="rounded-2xl border border-white/10 bg-[#165229] p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#CBE86B] uppercase">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Numéros de téléphone</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm font-semibold text-white tabular-nums">
                    {CONTACT_INFO.phones.map((phone) => (
                      <motion.a
                        key={phone}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#0E3F1E]/75 px-3.5 py-2 text-white transition-colors hover:border-[#CBE86B]/60 hover:bg-[#1E6B38] hover:text-[#CBE86B]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#CBE86B]" aria-hidden="true" />
                        <span>{phone}</span>
                      </motion.a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-2">
              <motion.a
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                  'Demande d’informations — GREEN HAND COOP CA'
                )}`}
                className="group inline-flex min-h-12 w-full items-center justify-between rounded-xl border border-white/15 bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-1.5 pr-1.5 pl-5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:from-[#65BC34] hover:to-[#134F27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Contacter par e-mail</span>
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </motion.a>
            </div>
          </motion.div>

          {/* Right column: Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-[#59A92C]/30 bg-[#EDF4E6] p-8 text-[#0E3F1E] shadow-lg sm:p-10 lg:col-span-7"
          >
            <h3 className="font-display text-2xl font-bold text-[#0E3F1E]">
              Formulaire de demande d’informations
            </h3>
            <p className="mt-2 text-sm text-[#3D594B]">
              Renseignez vos coordonnées et l’objet de votre demande. Les champs marqués d’un
              astérisque (*) sont requis.
            </p>

            <AnimatePresence mode="wait">
              {submittedData ? (
                <motion.div
                  key="contact-success"
                  role="status"
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 rounded-2xl border border-[#59A92C]/40 bg-[#F4F7EF] p-6 shadow-sm sm:p-8"
                >
                  <div className="flex items-center gap-3 text-base font-bold text-[#0E3F1E]">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#59A92C] to-[#0E3F1E] text-white">
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>Votre demande a bien été enregistrée</span>
                  </div>
                  <BotanicalStemAccent variant="light" className="mt-3" />
                  <p className="mt-3 text-sm leading-relaxed text-[#2C473A]">
                    Merci, <span className="font-semibold text-[#0E3F1E]">{submittedData.fullName}</span>.
                    Votre message concernant « {submittedData.topic} » a bien été transmis à la boîte de réception{' '}
                    <span className="font-semibold text-[#0E3F1E]">{CONTACT_INFO.email}</span> pour consultation et suivi par l’équipe GREEN HAND COOP CA.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <motion.a
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      href={buildMailtoHref(submittedData)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#65BC34] hover:to-[#134F27]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Envoyer aussi via votre messagerie</span>
                    </motion.a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedData(null);
                        setErrors({});
                        setForm({
                          fullName: '',
                          organization: '',
                          email: '',
                          category: 'client',
                          topic: 'Informations générales sur Green Hand COOP CA',
                          message: '',
                        });
                      }}
                      className="inline-flex min-h-11 items-center rounded-xl border border-[#0E3F1E]/20 bg-white px-4 py-2.5 text-sm font-medium text-[#0E3F1E] transition-colors hover:bg-[#EDF3E8]"
                    >
                      Nouvelle demande
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-7 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-fullname"
                          className="block text-sm font-semibold text-[#0E3F1E]"
                        >
                          Nom complet *
                        </label>
                        {isFullNameValid && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3A7D23]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Valide</span>
                          </span>
                        )}
                      </div>
                      <input
                        id="contact-fullname"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => {
                          setForm({ ...form, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                        }}
                        placeholder="Votre nom et prénom"
                        className={`mt-1.5 block min-h-11 w-full rounded-xl border bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] placeholder:text-[#4D6D59] transition-colors focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 ${
                          errors.fullName
                            ? 'border-red-600 focus:outline-red-600'
                            : isFullNameValid
                              ? 'border-[#59A92C]/65 focus:border-[#59A92C] focus:outline-[#59A92C]'
                              : 'border-[#0E3F1E]/15 focus:border-[#59A92C] focus:outline-[#59A92C]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-sm font-semibold text-[#0E3F1E]"
                      >
                        Entreprise / Organisation
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={form.organization}
                        onChange={(e) => setForm({ ...form, organization: e.target.value })}
                        placeholder="Facultatif"
                        className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] placeholder:text-[#4D6D59] transition-colors focus:border-[#59A92C] focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 focus:outline-[#59A92C]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#0E3F1E]"
                        >
                          Adresse e-mail *
                        </label>
                        {isEmailValid && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3A7D23]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Valide</span>
                          </span>
                        )}
                      </div>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="nom@exemple.com"
                        className={`mt-1.5 block min-h-11 w-full rounded-xl border bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] placeholder:text-[#4D6D59] transition-colors focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 ${
                          errors.email
                            ? 'border-red-600 focus:outline-red-600'
                            : isEmailValid
                              ? 'border-[#59A92C]/65 focus:border-[#59A92C] focus:outline-[#59A92C]'
                              : 'border-[#0E3F1E]/15 focus:border-[#59A92C] focus:outline-[#59A92C]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-category"
                        className="block text-sm font-semibold text-[#0E3F1E]"
                      >
                        Vous êtes / Type de demande
                      </label>
                      <select
                        id="contact-category"
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value as InquiryCategory })
                        }
                        className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] transition-colors focus:border-[#59A92C] focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 focus:outline-[#59A92C]"
                      >
                        <option value="client">Client</option>
                        <option value="prospect">Prospect</option>
                        <option value="fournisseur">Fournisseur</option>
                        <option value="partenaire">Partenaire</option>
                        <option value="commande">Commande / Devis</option>
                        <option value="autre">Autre</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-sm font-semibold text-[#0E3F1E]"
                    >
                      Objet de la demande
                    </label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                      className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0E3F1E]/15 bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] transition-colors focus:border-[#59A92C] focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 focus:outline-[#59A92C]"
                    >
                      <option value="Informations générales sur Green Hand COOP CA">
                        Informations générales sur Green Hand COOP CA
                      </option>
                      <option value="Culture et production de manioc">
                        Culture et production de manioc
                      </option>
                      <option value="Cultures de plantain, maïs et autres productions">
                        Cultures de plantain, maïs et autres productions
                      </option>
                      <option value="Élevage et production de poulets">
                        Élevage et production de poulets
                      </option>
                      <optgroup label="Nos épices en bocal (80 g)">
                        {SPICE_JARS.map((jar) => (
                          <option key={jar.id} value={jar.inquiryTopic}>
                            {jar.inquiryTopic}
                          </option>
                        ))}
                      </optgroup>
                      <option value="Partenariat agricole ou commercial">
                        Partenariat agricole ou commercial
                      </option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-[#0E3F1E]"
                      >
                        Votre message *
                      </label>
                      {isMessageValid && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3A7D23]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Prêt</span>
                        </span>
                      )}
                    </div>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                      }}
                      placeholder="Décrivez votre besoin, votre question ou votre projet de collaboration..."
                      className={`mt-1.5 block w-full rounded-xl border bg-[#E2EED9] px-3.5 py-2.5 text-sm text-[#0E3F1E] placeholder:text-[#4D6D59] transition-colors focus:bg-[#F7FBF3] focus:outline-2 focus:outline-offset-0 ${
                        errors.message
                          ? 'border-red-600 focus:outline-red-600'
                          : isMessageValid
                            ? 'border-[#59A92C]/65 focus:border-[#59A92C] focus:outline-[#59A92C]'
                            : 'border-[#0E3F1E]/15 focus:border-[#59A92C] focus:outline-[#59A92C]'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs font-medium text-red-700">{errors.message}</p>
                    )}
                  </div>

                  {errors.submit && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                    >
                      {errors.submit}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#4B6659]">
                      Boîte officielle destinataire : {CONTACT_INFO.email}
                    </p>
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={submitting ? undefined : { scale: 1.015 }}
                      whileTap={submitting ? undefined : { scale: 0.985 }}
                      className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-gradient-to-r from-[#59A92C] via-[#3A7D23] to-[#0E3F1E] py-1.5 pr-1.5 pl-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-md transition-all duration-200 hover:from-[#65BC34] hover:via-[#438D26] hover:to-[#134F27] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E3F1E] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      <span>{submitting ? 'Enregistrement...' : 'Envoyer la demande'}</span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#082312]/90 text-white transition-transform duration-150 group-hover:translate-x-0.5">
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
