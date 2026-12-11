"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "~/lib/LocaleProvider";
import { siteConfig } from "@/config/siteConfig";

// Solo las redes que exige el contrato de `site-navigation`: GitHub y LinkedIn.
// Las URLs salen de `siteConfig.socialLinks` (las mismas que ya usa el sitio).
const FOOTER_SOCIAL_NAMES = ["GitHub", "LinkedIn"] as const;

export default function AppFooter() {
  const pathname = usePathname();
  const { t } = useLocale();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const socialLinks = siteConfig.socialLinks.filter((socialLink) =>
    (FOOTER_SOCIAL_NAMES as readonly string[]).includes(socialLink.name)
  );

  return (
    <footer className="border-t border-border">
      <div className="max-w-275 mx-auto px-10 max-md:px-5 py-8 flex flex-col md:flex-row justify-between items-center gap-4 font-mono text-xs text-muted text-center md:text-left">
        <span>
          Kasti<span className="text-cyan">fy</span> · {new Date().getFullYear()}
        </span>
        <ul className="flex items-center gap-4 list-none m-0 p-0">
          {socialLinks.map((socialLink) => (
            <li key={socialLink.name}>
              <a
                href={socialLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted no-underline transition-colors hover:text-cyan"
              >
                {socialLink.name}
              </a>
            </li>
          ))}
        </ul>
        <span className="font-mono">{t.footer.tagline}</span>
      </div>
    </footer>
  );
}
