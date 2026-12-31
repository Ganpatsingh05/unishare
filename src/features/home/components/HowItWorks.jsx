import Link from "next/link";
import {
  ActionSend,
  ArtCalculator,
  ArtCheck,
  ArtHandshake,
  ArtWrite,
  ControlArrowUpRight,
} from "@components/ui/interfaceIcons";
import { SearchIcon } from "@components/ui/navigationIcons";
import styles from "./HowItWorks.module.css";

const stops = [
  {
    icon: SearchIcon,
    title: "Find what you need",
    body: "Browse rides, housing, marketplace listings, tickets and study resources. Catch up on announcements or look up a campus contact.",
  },
  {
    icon: ArtWrite,
    title: "Post, request or report",
    body: "Sign in to share something, request a listing or report an item in Lost & Found.",
  },
  {
    icon: ArtHandshake,
    title: "Follow up in My activity",
    body: "See whether your request was accepted. When it’s time to meet or hand something over, arrange it directly with the other student.",
  },
];

export default function HowItWorks() {
  return (
    <section className={styles.section} aria-labelledby="hm-how">
      <div className={styles.panel}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>
            How UniShare works
          </p>
          <h2 id="hm-how">Find it. <span>Share it.</span></h2>
          <div className={styles.activity}>
            <div className={styles.listing}>
              <span className={styles.itemIcon}><ArtCalculator aria-hidden size={24} /></span>
              <div>
                <p>Marketplace example</p>
                <strong>Scientific calculator</strong>
              </div>
            </div>
            <ol className={styles.receipt} role="list" aria-label="Example request in My activity">
              <li><ActionSend aria-hidden size={16} /> Request sent</li>
              <li><ArtCheck aria-hidden size={18} /> Request accepted</li>
              <li><ArtHandshake aria-hidden size={18} /> Arrange pickup</li>
            </ol>
          </div>
        </div>

        <div className={styles.guide}>
          <ol className={styles.stops} role="list" aria-label="How to use UniShare">
            {stops.map(({ icon: Icon, title, body }) => (
              <li className={styles.stop} key={title}>
                <span className={styles.marker}><Icon aria-hidden size={20} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.actions}>
            <Link href="#features" className={styles.explore}>
              Explore all services <ControlArrowUpRight aria-hidden size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
