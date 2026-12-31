"use client";

import { useAuth, useUI } from "@contexts/UniShareContext";
import { homeVars } from "../homeData";
import { destination } from "@lib/authDestination";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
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
  const router = useRouter();

  // Google returns to the site root after the backend creates the session.
  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("auth");
    if (!result) return;
    let target;
    try {
      target = sessionStorage.getItem("oauth_redirect");
      sessionStorage.removeItem("oauth_redirect");
    } catch {
      return;
    }
    if (result === "success" && target) router.replace(destination(target));
  }, [router]);

  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(compactQuery).matches, () => true);
  return (
    <main data-unishare-home={darkMode ? "dark" : "light"} style={homeVars(darkMode)} className="relative flex flex-col gap-12 overflow-x-clip pt-6 sm:gap-14 md:pt-8 min-[1100px]:[zoom:0.9] min-[1100px]:gap-20 [&>section]:relative [&>section]:z-[2]">
      {compact ? <CompactHero /> : <HandshakeHero dark={darkMode} />}
      <BrandRibbons />
      <CampusGuide dark={darkMode} />
      <div className="relative z-[2] flex flex-col gap-16 pb-12 sm:gap-20 sm:pb-16 lg:gap-24 lg:pb-20">
        <HowItWorks />
        <Promises />
        <ShareBand signedIn={Boolean(isAuthenticated)} />
      </div>
    </main>
  );
}
