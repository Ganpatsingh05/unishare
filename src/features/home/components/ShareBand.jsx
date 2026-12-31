"use client";

import Link from "next/link";
import { ActionArrowRight } from "@components/ui/interfaceIcons";
import styles from "./Sharing.module.css";

const ACTIONS = [
  { label: "Offer a ride", href: "/share-ride/postride" },
  { label: "Sell an item", href: "/marketplace/sell" },
  { label: "List a room", href: "/housing/post" },
  { label: "Sell a ticket", href: "/ticket/sell" },
  { label: "Report lost or found", href: "/lost-found/report" },
  { label: "Post an announcement", href: "/announcements/submit" },
];

export default function ShareBand({ signedIn }) {
  return (
    <section aria-labelledby="hm-join" className={styles.invite}>
      <div>
        <h2 id="hm-join">Got something to share?</h2>
        <p>{signedIn ? "Choose what you’d like to post." : "Sign in to post a ride, room or item for free."}</p>
      </div>
      {signedIn ? (
        <ul className={styles.posts}>
          {ACTIONS.map(({ label, href }) => (
            <li key={href}>
              <Link href={href}>{label}<ActionArrowRight size={16} aria-hidden /></Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.actions}>
          <Link href="/login">Sign in to post <ActionArrowRight size={18} aria-hidden /></Link>
          <Link href="#features">Explore campus</Link>
        </div>
      )}
    </section>
  );
}
