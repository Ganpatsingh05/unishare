"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArtCoffee,
  ControlArrowUp,
  ControlInstagram,
  ControlLinkedin,
  ControlMail,
  ControlYoutube,
} from "@components/ui/interfaceIcons";
import { FEATURES } from "@components/layout/header/navConfig";
import { useUI } from "@contexts/UniShareContext";
import { Wordmark } from "./header/headerKit";
import styles from "./Footer.module.css";

const serviceLinks = FEATURES.map(({ label, href }) => [label, href]);
const groups = [
  { title: "Explore", links: serviceLinks.slice(0, 4) },
  { title: "Campus", links: serviceLinks.slice(4) },
  { title: "Support", links: [
    ["Help Centre", "/info/help"],
    ["Safety Guidelines", "/info/support-guidelines"],
    ["Report Issues", "/info/report"],
    ["FAQs", "/info/faqs"],
  ] },
  { title: "About", links: [
    ["About UniShare", "/info/about"],
    ["Our Mission", "/info/mission"],
    ["Send Feedback", "/info/feedback"],
  ] },
  { title: "Legal", links: [
    ["Privacy Policy", "/info/privacy"],
    ["Terms of Service", "/info/terms"],
    ["Cookie Policy", "/info/cookies"],
    ["Community Guidelines", "/info/guidelines"],
    ["Data Protection", "/info/data-protection"],
  ] },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com/web.unishare", Icon: ControlInstagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/unishare-community/", Icon: ControlLinkedin },
  { label: "YouTube", href: "https://www.youtube.com/channel/UC12wrJ7qOgyu8xObo0ZKMFQ", Icon: ControlYoutube },
];

function backToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
}

export default function Footer({ reserveMobileNav = false }) {
  const { darkMode } = useUI();
  return (
    <footer className={styles.footer} data-reserve-nav={reserveMobileNav || undefined}>
      <div className={styles.inner}>
        <div className={styles.directory}>
          <div className={styles.contact}>
            <Link href="/" className={styles.brand} aria-label="UniShare home">
              <Image src="/images/logos/logounishare1.png" width={34} height={34} alt="" />
              <Wordmark dark={darkMode} className="text-[21px]" />
            </Link>
            <p>Built for students at LPU.</p>
            <a className={styles.email} href="mailto:support.unisharelpu@gmail.com">
              <ControlMail aria-hidden size={18} /> <span>support.unisharelpu@gmail.com</span>
            </a>
            <div className={styles.socials}>
              {socials.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon aria-hidden size={18} />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer navigation" className={styles.links}>
            {groups.map(({ title, links }) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} UniShare</p>
          <a className={styles.coffee} href="https://buymeacoffee.com/unishare" target="_blank" rel="noopener noreferrer">
            <ArtCoffee aria-hidden size={16} /> Buy us a coffee
          </a>
          <button type="button" onClick={backToTop}>Back to top <ControlArrowUp aria-hidden size={16} /></button>
        </div>
      </div>
    </footer>
  );
}
