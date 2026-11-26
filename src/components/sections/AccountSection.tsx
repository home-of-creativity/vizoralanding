import { Loader2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { BUSINESS_TYPES, PRIVACY_URL } from '../../content/account';
import { useLocale } from '../../i18n/LocaleContext';
import { Container } from '../ui';

type Phase = 'idle' | 'sending' | 'success' | 'error';

function fieldMessages(errors: unknown): Record<string, string> {
  if (!errors || typeof errors !== 'object') return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(errors)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === 'string' && first) out[key] = first;
  }
  return out;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm font-semibold text-red-700 dark:text-red-300">
      {message}
    </p>
  );
}

export function AccountSection() {
  const { locale, t } = useLocale();
  const f = t.account;
  const [businessType, setBusinessType] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [notice, setNotice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const sending = phase === 'sending';

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setPhase('sending');
    setNotice(f.sending);
    setErrors({});
    try {
      const response = await fetch('/api/auth/registration-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Locale': locale,
        },
        body: JSON.stringify({
          company_name: String(data.get('company_name') ?? ''),
          email: String(data.get('email') ?? ''),
          contact_phone: String(data.get('contact_phone') ?? ''),
          business_type: String(data.get('business_type') ?? ''),
          locale,
          privacy_consent: data.get('consent') === 'on',
        }),
      });
      const body = (await response.json().catch(() => null)) as { message?: unknown; errors?: unknown } | null;
      if (response.status === 202) {
        form.reset();
        setBusinessType('');
        setPhase('success');
        setNotice(typeof body?.message === 'string' && body.message ? body.message : f.success);
        return;
      }
      const fields = fieldMessages(body?.errors);
      setErrors(fields);
      setPhase('error');
      setNotice(typeof body?.message === 'string' && body.message ? body.message : response.status === 422 ? f.invalid : f.error);
    } catch {
      setPhase('error');
      setNotice(f.error);
    }
  };

  const described = (name: string) => (errors[name] ? `${name}-error` : undefined);

  return (
    <section id="account" aria-labelledby="account-title" className="relative py-28 sm:py-32">
      <Container className="max-w-3xl">
        <div aria-hidden className="mb-5 flex items-center gap-1.5">
          <span className="h-1.5 w-8 rounded-full bg-vz-purple dark:bg-primary" />
          <span className="h-1.5 w-14 rounded-full bg-vz-yellow" />
        </div>
        <h1 id="account-title" className="text-[2rem] leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
          {f.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{f.lead}</p>
        <h2 className="mt-8 text-lg font-bold text-ink">{f.stepsTitle}</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-relaxed text-muted">
          {f.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <form onSubmit={submit} className="card mt-8 grid gap-5 p-5 sm:p-8" aria-labelledby="account-title" aria-busy={sending}>
          <fieldset disabled={sending} className="grid gap-5 border-0 p-0 disabled:opacity-70">
            <label className="block text-sm font-semibold text-ink" htmlFor="account-company">
              {f.companyName}
              <input
                id="account-company"
                name="company_name"
                required
                minLength={2}
                maxLength={150}
                autoComplete="organization"
                aria-invalid={errors.company_name ? true : undefined}
                aria-describedby={described('company_name')}
                className="field mt-2"
              />
              <FieldError id="company_name-error" message={errors.company_name} />
            </label>
            <label className="block text-sm font-semibold text-ink" htmlFor="account-email">
              {f.email}
              <input
                id="account-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                dir="ltr"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={described('email')}
                className="field mt-2 rtl:text-right"
              />
              <FieldError id="email-error" message={errors.email} />
            </label>
            <label className="block text-sm font-semibold text-ink" htmlFor="account-phone">
              {f.phone}
              <input
                id="account-phone"
                name="contact_phone"
                type="tel"
                required
                minLength={6}
                autoComplete="tel"
                dir="ltr"
                aria-invalid={errors.contact_phone ? true : undefined}
                aria-describedby={described('contact_phone')}
                className="field mt-2 text-left"
              />
              <FieldError id="contact_phone-error" message={errors.contact_phone} />
            </label>
            <label className="block text-sm font-semibold text-ink" htmlFor="account-type">
              {f.businessType}
              <select
                id="account-type"
                name="business_type"
                required
                value={businessType}
                onChange={(event) => setBusinessType(event.target.value)}
                aria-invalid={errors.business_type ? true : undefined}
                aria-describedby={described('business_type')}
                className="field mt-2"
              >
                <option value="" disabled>
                  {f.choose}
                </option>
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {f.types[type]}
                  </option>
                ))}
              </select>
              <FieldError id="business_type-error" message={errors.business_type} />
            </label>
            <label className="flex items-start gap-3 text-sm leading-relaxed text-ink" htmlFor="account-consent">
              <input
                id="account-consent"
                name="consent"
                type="checkbox"
                required
                aria-invalid={errors.privacy_consent ? true : undefined}
                aria-describedby={errors.privacy_consent ? 'privacy_consent-error' : undefined}
                className="mt-1 size-4 accent-vz-purple"
              />
              <span>
                {f.privacyBefore}
                <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline underline-offset-2">
                  {f.privacyLink}
                </a>
                {f.privacyAfter}
              </span>
            </label>
            <FieldError id="privacy_consent-error" message={errors.privacy_consent} />
          </fieldset>

          <div
            role={phase === 'error' ? 'alert' : 'status'}
            aria-live={phase === 'error' ? 'assertive' : 'polite'}
            aria-atomic="true"
            className={
              phase === 'success'
                ? 'rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                : phase === 'error'
                  ? 'rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 dark:bg-red-950/40 dark:text-red-200'
                  : phase === 'sending'
                    ? 'rounded-xl bg-vz-yellow/25 px-4 py-3 text-sm font-semibold text-ink'
                    : 'sr-only'
            }
          >
            {notice}
          </div>

          <button type="submit" className="btn-primary w-full sm:w-fit" disabled={sending} aria-busy={sending}>
            {sending && <Loader2 aria-hidden className="size-4 animate-spin" />}
            <span aria-hidden={sending}>{sending ? f.sending : f.submit}</span>
          </button>
        </form>
      </Container>
    </section>
  );
}
