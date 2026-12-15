import { ShoppingBag } from "lucide-react";
import { official } from "@/content/public-club";
import { siteMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/routes";
import styles from "./social-links.module.css";

export function SocialLinks({ locale, placement }: { locale: Locale; placement: "header" | "menu" }) {
  const links = [
    { href: official.shop, label: siteMessages(locale)("shop"), icon: <ShoppingBag width={19} height={19} /> },
    { href: official.instagram, label: "Instagram", icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>
    ) },
    { href: official.linkedIn, label: "LinkedIn", icon: (
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.4 10h3.2v10H3.4zm6.2 0h3v1.4c.5-.9 1.6-1.6 3.2-1.6 3 0 4.2 1.8 4.2 4.7V20h-3.2v-5c0-1.5-.4-2.5-1.8-2.5-1.5 0-2.2 1.1-2.2 2.5v5H9.6z" /></svg>
    ) },
  ];
  return <div className={`${styles.icons} ${styles[placement]}`}>
    {links.map(({ href, label, icon }) => <a key={href} href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer">
      <span aria-hidden="true">{icon}</span>
    </a>)}
  </div>;
}
