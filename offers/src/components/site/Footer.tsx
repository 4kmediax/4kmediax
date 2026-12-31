import Link from "next/link";
import { campaign, company } from "@/config/campaign";
import { Logo } from "./Logo";

const item = "inline-block py-2.5 text-soft hover:text-brand";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink-floor">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-soft">
            {campaign.name} is a selective business growth initiative by {company.name}.
          </p>
          <a href={company.website} className="link mt-3 inline-block py-2.5">Visit 4kmedia.in</a>
        </div>
        <nav aria-label="Program documents">
          <h2 className="mb-2 font-semibold">Program</h2>
          <ul>
            <li><Link className={item} href="/guidelines">Program Guidelines</Link></li>
            <li><Link className={item} href="/terms">Terms and Conditions</Link></li>
            <li><Link className={item} href="/privacy">Privacy Policy</Link></li>
          </ul>
        </nav>
        <nav aria-label="Social media">
          <h2 className="mb-2 font-semibold">Follow</h2>
          <ul>
            {company.social.map((s) => (
              <li key={s.href}><a className={item} href={s.href} rel="noopener" target="_blank">{s.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 font-semibold">Contact</h2>
          <a className={item} href={`mailto:${company.email}`}>{company.email}</a><br />
          <a className={item} href={company.phoneHref}>{company.phone}</a>
          <p className="text-sm text-soft">{company.hours}</p>
          <a className={`${item} text-sm`} href={company.mapUrl} rel="noopener" target="_blank">{company.address}</a>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="wrap pb-28 pt-6 text-sm text-soft md:pb-6">
          © {campaign.year} {company.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
