import Link from "next/link";
import { ArtShieldCheck, ControlArrowUpRight } from "@components/ui/interfaceIcons";
import { RidesIcon, MarketplaceIcon, ResourcesIcon } from "@components/ui/featureIcons";
import styles from "./Sharing.module.css";

const links = [
  { icon: RidesIcon, label: "Split the fare", description: "Find students heading your way.", href: "/share-ride" },
  { icon: MarketplaceIcon, label: "Buy and sell", description: "Give used items a second life.", href: "/marketplace/buy" },
  { icon: ResourcesIcon, label: "Share study notes", description: "Find notes for your course.", href: "/resources" },
];

export default function Promises() {
  return (
    <section aria-labelledby="hm-promise" className={styles.panel}>
      <h2 id="hm-promise">What can you share on campus?</h2>
      <div className={styles.options}>
        {links.map(({ icon: Icon, label, description, href }) => (
          <Link key={href} href={href}>
            <span className={styles.icon}><Icon aria-hidden size={22} /></span>
            <span><strong>{label}</strong><span>{description}</span></span>
            <ControlArrowUpRight aria-hidden size={18} />
          </Link>
        ))}
      </div>
      <div className={styles.safety}>
        <ArtShieldCheck aria-hidden size={18} />
        <p>Meet in public and check items before paying. <Link href="/info/support-guidelines">Safety guidelines</Link></p>
      </div>
    </section>
  );
}
