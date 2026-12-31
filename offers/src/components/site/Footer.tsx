import Link from "next/link";
import { campaign, company } from "@/config/campaign";
import { Logo } from "./Logo";
import { MotionToggle } from "./MotionToggle";

const item = "inline-flex min-h-11 items-center hover:text-brand";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-soft">
      <div className="wrap py-12">
        <div className="text-white"><Logo /></div>
        <nav aria-label="Footer" className="mt-5">
          <ul className="flex flex-wrap gap-x-6">
            <li><a className={item} href={company.website}>4kmedia.in&nbsp;<span aria-hidden>↗</span></a></li>
            <li><Link className={item} href="/terms">Terms of Service</Link></li>
            <li><Link className={item} href="/privacy">Privacy Policy</Link></li>
            <li><Link className={item} href="/guidelines">Program Guidelines</Link></li>
            <li><a className={item} href={`mailto:${company.email}`}>{company.email}</a></li>
            <li><a className={item} href={company.phoneHref}>{company.phone}</a></li>
          </ul>
        </nav>
        <a className={`${item} max-w-xl`} href={company.mapUrl} rel="noopener" target="_blank">{company.address}</a>
        <div className="mt-4 flex flex-col gap-x-6 lg:flex-row lg:items-center">
          <p className="mr-auto py-3">© {campaign.year} {company.name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6">
            <li className="motion-reduce:hidden"><MotionToggle className={`${item} aria-pressed:text-brand`} /></li>
            {/* Required by the Storyset licence for as long as its artwork is used. */}
            <li><a className={item} href="https://storyset.com" rel="noopener" target="_blank">Illustrations by Storyset</a></li>
            {company.social.map((s) => <li key={s.href}><a className={item} href={s.href} rel="noopener" target="_blank">{s.label}</a></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
