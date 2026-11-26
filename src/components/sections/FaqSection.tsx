import { useRef } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { useReveal } from '../../lib/motion';
import { Container, SectionHeading } from '../ui';

export function FaqSection() {
  const { t } = useLocale();
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} id="faq" aria-labelledby="faq-title" className="relative bg-bg-alt py-20 sm:py-28">
      <Container>
        <SectionHeading id="faq-title" title={t.faq.title} />
        <div className="mt-12 grid gap-4">
          {t.faq.items.map((item) => (
            <article key={item.question} data-reveal className="card p-6 sm:p-8">
              <h3 className="text-lg font-bold text-ink">{item.question}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{item.answer}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
