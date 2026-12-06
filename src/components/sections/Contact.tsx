'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  GitBranch,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { Button } from '../ui/Button';
import ScrollReveal from '@/components/motion/ScrollReveal';
import { isSafePublicUrl } from '@/lib/security/validation';
import {
  CONTACT_LIMITS,
  submitContactInquiry,
  validateContactForm,
  type ContactFieldErrors,
  type ContactFieldName,
  type ContactFormValues,
} from '@/lib/cms/contact';
import type { SiteSettingsRecord } from '@/lib/supabase/types';
import styles from './Contact.module.css';

const LinkedinIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

interface ContactProps {
  settings?: SiteSettingsRecord;
}

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  message: '',
};

export default function Contact({ settings }: ContactProps = {}) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const submittingRef = useRef(false);

  const [copiedTarget, setCopiedTarget] = useState<'email' | 'phone' | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const [formState, setFormState] = useState<ContactFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [isSending, setIsSending] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const email = settings?.email?.trim() || 'himaamer937@gmail.com';
  const phone = settings?.phone?.trim() || '+20 109 627 1378';
  const location = settings?.location?.trim() || 'Mansoura, Egypt';
  const githubUrl =
    settings?.github_url && isSafePublicUrl(settings.github_url, false)
      ? settings.github_url
      : 'https://github.com/EbrahimAmer207';
  const linkedinUrl =
    settings?.linkedin_url && isSafePublicUrl(settings.linkedin_url, false)
      ? settings.linkedin_url
      : 'https://www.linkedin.com/in/ebrahim-amer0/';

  const telHref = `tel:${phone.replace(/[^+\d]/g, '')}`;

  const copyToClipboard = async (text: string, target: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setCopyAnnouncement(
        target === 'email' ? `Copied email ${text}` : `Copied phone number ${text}`
      );
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 2200);
    } catch {
      setCopyAnnouncement(`Could not copy ${target} automatically. Please copy manually.`);
    }
  };

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = e.target.name as ContactFieldName;
    const value = e.target.value;

    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitStatus) {
      setSubmitStatus(null);
    }
  };

  const focusFirstInvalid = (errors: ContactFieldErrors) => {
    if (errors.name) {
      nameInputRef.current?.focus();
    } else if (errors.email) {
      emailInputRef.current?.focus();
    } else if (errors.message) {
      messageInputRef.current?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSending) return;

    const validation = validateContactForm(formState);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setSubmitStatus({
        type: 'error',
        message: 'Please review the highlighted fields before sending your message.',
      });
      focusFirstInvalid(validation.errors);
      return;
    }

    submittingRef.current = true;
    setIsSending(true);
    setFieldErrors({});
    setSubmitStatus(null);

    try {
      const result = await submitContactInquiry(email, validation.sanitized);
      if (result.ok) {
        setFormState(INITIAL_VALUES);
        setSubmitStatus({ type: 'success', message: result.statusMessage });
      } else {
        setSubmitStatus({ type: 'error', message: result.statusMessage });
      }
    } finally {
      submittingRef.current = false;
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading">
      <div className="container">
        <ScrollReveal as="header" variant="unmask-line" className={styles.header}>
          <div className="pulse-badge">
            <span className={styles.eyebrowCode}>05 / CONTACT &amp; INQUIRIES</span>
          </div>
          <div className={styles.headerSplit}>
            <h2 id="contact-heading" className={styles.title}>
              Let&rsquo;s Construct Something Great.
            </h2>
            <p className={styles.subtitle}>
              Reach out for Junior Front-End Developer roles, structured internships, or
              selected React and Next.js engineering engagements.
            </p>
          </div>
        </ScrollReveal>

        <div className={styles.grid}>
          {/* Left: Direct Access & Verified Contact Alternatives */}
          <ScrollReveal variant="slide-inline" delay={60} className={styles.contactDetails}>
            <h3 className={styles.columnTitle}>Direct Access</h3>
            <p className={styles.columnDesc}>
              Prefer direct outreach? Email or call directly, copy details to your clipboard,
              or review repositories and profile links below.
            </p>

            <div className={styles.availabilityCard}>
              <div className={styles.availabilityLine}>
                <span className={styles.availabilityDot} aria-hidden="true" />
                <span>
                  Open to Junior Front-End Engineer roles, internships, and React / Next.js
                  contracts.
                </span>
              </div>
              <div className={styles.locationLine}>
                <MapPin size={14} className={styles.locationIcon} aria-hidden="true" />
                <span>Based in {location} · Available for remote &amp; hybrid teams</span>
              </div>
            </div>

            <span className="sr-only" aria-live="polite">
              {copyAnnouncement}
            </span>

            <div className={styles.cardsWrap}>
              <div className={styles.contactCard}>
                <div className={styles.cardLeft}>
                  <span className={styles.iconBox}>
                    <Mail size={17} aria-hidden="true" />
                  </span>
                  <div className={styles.cardInfo}>
                    <span className={styles.cardLabel}>DIRECT EMAIL</span>
                    <a href={`mailto:${email}`} className={styles.cardLink}>
                      {email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.copyBtn}
                  onClick={() => copyToClipboard(email, 'email')}
                  aria-label={`Copy email address ${email}`}
                  title={copiedTarget === 'email' ? 'Copied' : 'Copy email'}
                >
                  {copiedTarget === 'email' ? (
                    <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className={styles.contactCard}>
                <div className={styles.cardLeft}>
                  <span className={styles.iconBox}>
                    <Phone size={17} aria-hidden="true" />
                  </span>
                  <div className={styles.cardInfo}>
                    <span className={styles.cardLabel}>PHONE / DIRECT CALL</span>
                    <a href={telHref} className={styles.cardLink}>
                      {phone}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.copyBtn}
                  onClick={() => copyToClipboard(phone, 'phone')}
                  aria-label={`Copy phone number ${phone}`}
                  title={copiedTarget === 'phone' ? 'Copied' : 'Copy phone number'}
                >
                  {copiedTarget === 'phone' ? (
                    <Check size={16} className={styles.checkIcon} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className={styles.socialsRow} aria-label="Verified external profiles">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
              >
                <GitBranch size={16} aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight size={14} className={styles.externalCue} aria-hidden="true" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
              >
                <LinkedinIcon />
                <span>LinkedIn</span>
                <ArrowUpRight size={14} className={styles.externalCue} aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>

          {/* Right: Accessible FormSubmit Inquiry Form */}
          <ScrollReveal variant="stagger-card" delay={140}>
            <div className={styles.formCard}>
              <form
                onSubmit={handleSubmit}
                noValidate
                className={styles.form}
                aria-labelledby="contact-form-title"
              >
                <div className={styles.formHeader}>
                  <h3 id="contact-form-title" className={styles.formTitle}>
                    Send a Message
                  </h3>
                  <p className={styles.requiredNote}>
                    Fields marked <span className={styles.requiredMark}>*</span> are required.
                  </p>
                </div>

                {submitStatus ? (
                  <div
                    role={submitStatus.type === 'error' ? 'alert' : 'status'}
                    aria-live={submitStatus.type === 'error' ? 'assertive' : 'polite'}
                    className={`${styles.statusBanner} ${
                      submitStatus.type === 'success' ? styles.statusSuccess : styles.statusError
                    }`}
                  >
                    {submitStatus.type === 'success' ? (
                      <CheckCircle2 size={18} className={styles.statusIcon} aria-hidden="true" />
                    ) : (
                      <AlertCircle size={18} className={styles.statusIcon} aria-hidden="true" />
                    )}
                    <div className={styles.statusBody}>
                      <p className={styles.statusText}>{submitStatus.message}</p>
                      {submitStatus.type === 'error' ? (
                        <a href={`mailto:${email}`} className={styles.fallbackMailLink}>
                          Open default mail client ({email})
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className={styles.inputGroup}>
                  <label htmlFor="contact-name" className={styles.inputLabel}>
                    Your Name <span className={styles.requiredMark} aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={CONTACT_LIMITS.maxNameLength}
                    placeholder="e.g. Sarah Ahmed"
                    value={formState.name}
                    onChange={handleFieldChange}
                    disabled={isSending}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    className={`${styles.input} ${fieldErrors.name ? styles.inputInvalid : ''}`}
                  />
                  {fieldErrors.name ? (
                    <p id="contact-name-error" className={styles.fieldError}>
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="contact-email" className={styles.inputLabel}>
                    Email Address <span className={styles.requiredMark} aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailInputRef}
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    maxLength={CONTACT_LIMITS.maxEmailLength}
                    placeholder="you@company.com"
                    value={formState.email}
                    onChange={handleFieldChange}
                    disabled={isSending}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                    className={`${styles.input} ${fieldErrors.email ? styles.inputInvalid : ''}`}
                  />
                  {fieldErrors.email ? (
                    <p id="contact-email-error" className={styles.fieldError}>
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>

                <div className={styles.inputGroup}>
                  <div className={styles.labelRow}>
                    <label htmlFor="contact-message" className={styles.inputLabel}>
                      Message <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>
                    <span className={styles.charHint}>
                      {formState.message.trim().length} / {CONTACT_LIMITS.maxMessageLength}
                    </span>
                  </div>
                  <textarea
                    ref={messageInputRef}
                    id="contact-message"
                    name="message"
                    rows={5}
                    autoComplete="off"
                    required
                    maxLength={CONTACT_LIMITS.maxMessageLength}
                    placeholder="Share a front-end role, internship timeline, or React / Next.js project scope..."
                    value={formState.message}
                    onChange={handleFieldChange}
                    disabled={isSending}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? 'contact-message-error' : 'contact-message-hint'
                    }
                    className={`${styles.textarea} ${
                      fieldErrors.message ? styles.inputInvalid : ''
                    }`}
                  />
                  {fieldErrors.message ? (
                    <p id="contact-message-error" className={styles.fieldError}>
                      {fieldErrors.message}
                    </p>
                  ) : (
                    <p id="contact-message-hint" className={styles.fieldHint}>
                      Minimum {CONTACT_LIMITS.minMessageLength} characters.
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  magnetic={false}
                  disabled={isSending}
                  aria-busy={isSending}
                  className={styles.submitBtn}
                >
                  {isSending ? (
                    <span>Sending Inquiry...</span>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={15} aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
