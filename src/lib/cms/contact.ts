export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export type ContactFieldName = keyof ContactFormValues;

export type ContactFieldErrors = Partial<Record<ContactFieldName, string>>;

export interface ContactValidationResult {
  valid: boolean;
  sanitized: ContactFormValues;
  errors: ContactFieldErrors;
}

export interface ContactSubmissionResult {
  ok: boolean;
  statusMessage: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_LIMITS = {
  minNameLength: 2,
  maxNameLength: 100,
  maxEmailLength: 160,
  minMessageLength: 10,
  maxMessageLength: 3000,
} as const;

export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const sanitized: ContactFormValues = {
    name: values.name.trim(),
    email: values.email.trim(),
    message: values.message.trim(),
  };

  const errors: ContactFieldErrors = {};

  if (!sanitized.name) {
    errors.name = 'Please enter your full name.';
  } else if (sanitized.name.length < CONTACT_LIMITS.minNameLength) {
    errors.name = `Name must be at least ${CONTACT_LIMITS.minNameLength} characters.`;
  } else if (sanitized.name.length > CONTACT_LIMITS.maxNameLength) {
    errors.name = `Name must be ${CONTACT_LIMITS.maxNameLength} characters or fewer.`;
  }

  if (!sanitized.email) {
    errors.email = 'Please enter your email address.';
  } else if (
    sanitized.email.length > CONTACT_LIMITS.maxEmailLength ||
    !EMAIL_PATTERN.test(sanitized.email)
  ) {
    errors.email = 'Please enter a valid email address (e.g. name@company.com).';
  }

  if (!sanitized.message) {
    errors.message = 'Please enter a brief message about your role or project.';
  } else if (sanitized.message.length < CONTACT_LIMITS.minMessageLength) {
    errors.message = `Message should be at least ${CONTACT_LIMITS.minMessageLength} characters.`;
  } else if (sanitized.message.length > CONTACT_LIMITS.maxMessageLength) {
    errors.message = `Message must be ${CONTACT_LIMITS.maxMessageLength} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

/**
 * Preserves the existing FormSubmit AJAX integration and verifies both HTTP status
 * and FormSubmit's `{ success }` payload flag before reporting delivery success.
 */
export async function submitContactInquiry(
  recipientEmail: string,
  values: ContactFormValues,
  fetchFn: typeof fetch = fetch
): Promise<ContactSubmissionResult> {
  try {
    const response = await fetchFn(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          Name: values.name,
          Email: values.email,
          Message: values.message,
          _subject: `New Portfolio Message from ${values.name}`,
        }),
      }
    );

    let payload: { success?: boolean | string; message?: string } | null = null;
    try {
      payload = (await response.json()) as { success?: boolean | string; message?: string };
    } catch {
      payload = null;
    }

    const acceptedByProvider =
      response.ok &&
      payload !== null &&
      (payload.success === true || payload.success === 'true');

    if (!acceptedByProvider) {
      const serverHint =
        payload && typeof payload.message === 'string' && payload.message.trim()
          ? ` ${payload.message.trim()}`
          : '';
      return {
        ok: false,
        statusMessage: `Unable to deliver via the contact form right now.${serverHint} Your message was preserved—please copy ${recipientEmail} on the left to email directly.`,
      };
    }

    return {
      ok: true,
      statusMessage:
        'Message sent. Thank you for reaching out—I will respond as soon as possible.',
    };
  } catch {
    return {
      ok: false,
      statusMessage: `Network error while sending your message. Your draft has been kept—please email ${recipientEmail} directly if the issue persists.`,
    };
  }
}
