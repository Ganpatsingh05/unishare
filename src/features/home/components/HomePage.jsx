"use client";

import { useAuth, useUI } from "@contexts/UniShareContext";
import { homeVars } from "../homeData";
import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import "./homeResponsive.css";
import CompactHero from "./CompactHero";
import BrandRibbons from "./BrandRibbons";
import CampusGuide from "./CampusGuide";
import HowItWorks from "./HowItWorks";
import Promises from "./Promises";
import ShareBand from "./ShareBand";

/** The UniShare home page, built around the logo: two arms meeting in a handshake. */
const HandshakeHero = dynamic(() => import("./HandshakeHero"));
const compactQuery = "(max-width: 1099px)";
function subscribe(listener) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export default function HomePage() {
  const { darkMode } = useUI();
  const { isAuthenticated } = useAuth();
  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(compactQuery).matches, () => true);
  return (
    <main data-unishare-home={darkMode ? "dark" : "light"} style={homeVars(darkMode)} className="relative flex flex-col gap-12 overflow-x-clip pb-6 pt-6 sm:gap-14 md:pt-8 min-[1100px]:[zoom:0.9] min-[1100px]:gap-28 min-[1100px]:pb-12">
      {compact ? <CompactHero /> : <HandshakeHero dark={darkMode} />}
      <BrandRibbons />
      <CampusGuide dark={darkMode} />
      <HowItWorks compact={compact} dark={darkMode} />
      <Promises compact={compact} dark={darkMode} />
      <ShareBand compact={compact} signedIn={Boolean(isAuthenticated)} />
    </main>
  );
}
