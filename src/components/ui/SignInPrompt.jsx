"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { useUI } from "@contexts/UniShareContext";
import { Wordmark } from "@components/layout/header/headerKit";
import { sectionFor } from "@components/layout/header/navConfig";
import { SLIDES } from "@features/home/homeData";
import { ActionArrowRight } from "./interfaceIcons";
import styles from "./SignInPrompt.module.css";

export default function SignInPrompt({ title, body, cta = "Sign in", heading: Heading = "h2", children }) {
  const { darkMode } = useUI();
  const id = useId();
  const pathname = usePathname();
  const feature = sectionFor(pathname);
  const slide = SLIDES.find(item => item.key === feature?.key);
  const destination = typeof window === "undefined"
    ? pathname
    : window.location.pathname + window.location.search + window.location.hash;
  const href = `/login?redirect=${encodeURIComponent(destination)}`;

  return (
    <section className={styles.prompt} aria-labelledby={id} data-dark={darkMode}>
      <div className={styles.card}>
        <div className={styles.art}>
          <Image
            src={slide?.image || "/images/home/campus-move-in.webp"}
            alt=""
            fill
            sizes="(max-width: 640px) 95vw, 400px"
            style={{ objectFit: "cover", objectPosition: `${slide?.focus ?? 50}% 50%` }}
          />
        </div>
        <div className={styles.content}>
          <div className={styles.brand}>
            <Image src="/images/logos/logounishare1.png" alt="" width={34} height={34} />
            <Wordmark dark={darkMode} />
          </div>
          <Heading id={id} className={styles.title}>{title}</Heading>
          <p className={styles.body}>{body}</p>
          <Link href={href} className={styles.primary}>
            {cta} <ActionArrowRight aria-hidden size={20} />
          </Link>
          <p className={styles.signup}>
            New to UniShare? <Link href={href + "&mode=signup"}>Create account</Link>
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
