import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./public-content.module.css";

export function Block({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return <section className={styles.block} id={id}><h2>{title}</h2>{children}</section>;
}

export function OfficialLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className={styles.action} href={href}>{children}<ArrowUpRight size={16} aria-hidden /></a>;
}

export function Email({ address }: { address: string }) {
  return <a href={`mailto:${address}`}>{address}</a>;
}
