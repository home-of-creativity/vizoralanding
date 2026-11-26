import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '../../i18n/LocaleContext';
import { AccountSection } from './AccountSection';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function renderAccount(locale: 'ar' | 'en') {
  document.documentElement.lang = locale;
  window.history.replaceState(null, '', locale === 'ar' ? '/ar/account' : '/en/account');
  return render(
    <LocaleProvider>
      <AccountSection />
    </LocaleProvider>,
  );
}

async function fillArabic(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('اسم الشركة'), 'شركة النور');
  await user.type(screen.getByLabelText('البريد الإلكتروني'), 'owner@example.com');
  await user.type(screen.getByLabelText('الهاتف'), '+963958940920');
  await user.selectOptions(screen.getByLabelText('نوع النشاط'), 'retail');
  await user.click(screen.getByRole('checkbox'));
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('account request form', () => {
  it('shows that the request is being sent, then the success message inside the form', async () => {
    const user = userEvent.setup();
    const pending = deferred<Response>();
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() => pending.promise);
    vi.stubGlobal('fetch', fetchMock);
    renderAccount('ar');
    await fillArabic(user);

    await user.click(screen.getByRole('button', { name: 'إرسال الطلب' }));

    const form = screen.getByRole('form', { name: 'إنشاء حساب' });
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('جاري إرسال الطلب…'));
    expect(form.contains(screen.getByRole('status'))).toBe(true);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/registration-requests');
    expect(JSON.parse(String(fetchMock.mock.calls[0][1].body))).toMatchObject({
      company_name: 'شركة النور',
      email: 'owner@example.com',
      contact_phone: '+963958940920',
      business_type: 'retail',
      locale: 'ar',
      privacy_consent: true,
    });

    pending.resolve(new Response(JSON.stringify({ message: 'تم استلام الطلب وهو قيد المراجعة.' }), { status: 202 }));

    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('تم استلام الطلب وهو قيد المراجعة.'));
    expect(form.contains(screen.getByRole('status'))).toBe(true);
    expect((screen.getByLabelText('اسم الشركة') as HTMLInputElement).value).toBe('');
  });

  it('shows the failure and the field message inside the form', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'بعض الحقول تحتاج إلى مراجعة.', errors: { email: ['البريد الإلكتروني غير صالح.'] } }), {
          status: 422,
        }),
      ),
    );
    renderAccount('ar');
    await fillArabic(user);
    await user.click(screen.getByRole('button', { name: 'إرسال الطلب' }));

    const form = screen.getByRole('form', { name: 'إنشاء حساب' });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('بعض الحقول تحتاج إلى مراجعة.'));
    expect(form.contains(screen.getByRole('alert'))).toBe(true);
    expect(form.contains(screen.getByText('البريد الإلكتروني غير صالح.'))).toBe(true);
    expect(screen.getByLabelText('البريد الإلكتروني', { exact: false }).getAttribute('aria-invalid')).toBe('true');
  });

  it('shows a connection failure inside the form', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    renderAccount('en');
    await user.type(screen.getByLabelText('Company name'), 'North Co');
    await user.type(screen.getByLabelText('Email'), 'owner@example.com');
    await user.type(screen.getByLabelText('Phone'), '+963958940920');
    await user.selectOptions(screen.getByLabelText('Business type'), 'services');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Send request' }));

    const form = screen.getByRole('form', { name: 'Create an account' });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('The request could not be sent. Check your connection and try again.'));
    expect(form.contains(screen.getByRole('alert'))).toBe(true);
  });
});
