import Image from 'next/image';
import Link from 'next/link';
import { SUPPORT_EMAIL } from '@/lib/public-config';

export default function SiteFooter() {
  return (
    <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-3">
            <Image
              src="https://res.cloudinary.com/intellme/image/upload/w_64,h_64,c_fit,q_auto,f_auto/v1770328403/SAVR_Logo_NO_BG_3_hixen3.png"
              alt="SAVR"
              width={28}
              height={28}
              className="w-7 h-7"
              unoptimized
            />
            <span className="text-lg font-bold text-foreground">SAVR</span>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
          >
            <Link href="/pricing" className="text-sm text-foreground-muted transition-colors hover:text-primary">
              Pricing
            </Link>
            <Link href="/faq" className="text-sm text-foreground-muted transition-colors hover:text-primary">
              FAQ
            </Link>
            <Link href="/terms" className="text-sm text-foreground-muted transition-colors hover:text-primary">
              Terms
            </Link>
            <Link href="/privacy" className="text-sm text-foreground-muted transition-colors hover:text-primary">
              Privacy
            </Link>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-sm text-foreground-muted transition-colors hover:text-primary"
            >
              Contact
            </a>
          </nav>
          <p className="text-sm text-foreground-muted">
            &copy; {new Date().getFullYear()} SAVR. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
