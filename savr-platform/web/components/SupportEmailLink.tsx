import type { ReactNode } from 'react';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/public-config';

interface SupportEmailLinkProps {
  children?: ReactNode;
  className?: string;
}

export default function SupportEmailLink({
  children = SUPPORT_EMAIL,
  className = 'text-primary hover:underline',
}: SupportEmailLinkProps) {
  return (
    <a href={SUPPORT_MAILTO} className={className}>
      {children}
    </a>
  );
}
