'use client';

import { useId, useState, type ReactNode } from 'react';

interface FAQItemProps {
  question: string;
  answer: ReactNode;
  variant?: 'default' | 'pricing';
  defaultOpen?: boolean;
}

export default function FAQItem({
  question,
  answer,
  variant = 'default',
  defaultOpen = false,
}: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const rawId = useId();
  const answerId = `faq-answer-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const isPricing = variant === 'pricing';

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-200"
      style={{
        background: isPricing
          ? isOpen
            ? 'rgba(13, 17, 41, 0.8)'
            : 'rgba(13, 17, 41, 0.5)'
          : isOpen
            ? 'rgba(20, 18, 16, 0.85)'
            : 'rgba(20, 18, 16, 0.6)',
        border: isPricing
          ? `1px solid ${isOpen ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 255, 255, 0.06)'}`
          : `1px solid ${isOpen ? 'var(--color-border-strong)' : 'rgba(255, 255, 255, 0.06)'}`,
      }}
    >
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="w-full px-6 py-5 text-left flex justify-between items-center gap-4"
      >
        <span className="font-semibold text-foreground text-sm">{question}</span>
        <svg
          className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke={isPricing ? '#6b7294' : 'var(--color-foreground-muted)'}
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>
      <div
        id={answerId}
        hidden={!isOpen}
        className={`px-6 pb-5 text-sm leading-relaxed ${
          isPricing ? 'text-foreground-muted' : ''
        }`}
        style={isPricing ? undefined : { color: 'var(--color-foreground-muted)' }}
      >
        {answer}
      </div>
    </div>
  );
}
