"use client";

import { useUI } from '@contexts/UniShareContext';
import { usePathname } from "next/navigation";
import GalaxyDesktop from "./GalaxyDesktop";

export default function GlobalBackground() {
  const { darkMode } = useUI();

  const home = usePathname() === "/";
  return (
    <div 
      className="fixed inset-0 transition-colors duration-500 overflow-hidden -z-50"
      style={{ backgroundColor: darkMode ? '#0a0a0a' : '#fafafa' }}
    >
      <div className={home ? "max-[1100px]:hidden" : undefined}><GalaxyDesktop /></div>
      {home && <div className="absolute inset-0 min-[1100px]:hidden" style={{
        background: darkMode ? "linear-gradient(155deg,#102c31,#0c1725 65%)" : "linear-gradient(155deg,#c5eaff,#eef8ff 70%)",
      }} />}
    </div>
  );
}
