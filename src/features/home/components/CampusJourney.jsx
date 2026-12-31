"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./CampusJourney.module.css";

const planeOutline = "M 9 8 L 15 12 L 21 16 L 27 20 L 35 25 L 42 30 L 58 42 L 46 51 L 37 57 L 27 64 L 18 70 L 10 75 L 13 66 L 16 57 L 20 47 L 22 42 L 19 34 L 16 25 L 12 16 L 10 11 Z";

export default function CampusJourney() {
  const journey = useRef(null);
  const trail = useRef(null);

  useEffect(() => {
    const track = journey.current;
    const page = track.parentElement;
    const main = page.querySelector("main");
    const ribbons = page.querySelector("[data-journey-start]");
    const car = page.querySelector("[data-journey-car]");
    const parcel = page.querySelector("[data-journey-parcel]");
    if (!main || !ribbons || !car || !parcel || !CSS.supports("offset-path: path('M0 0 L1 1')")) return;

    function measure() {
      const logo = page.querySelector("[data-footer-mark]");
      if (!logo) return;
      const bounds = page.getBoundingClientRect();
      const width = page.clientWidth;
      const scale = width / bounds.width;
      const top = (ribbons.getBoundingClientRect().bottom - bounds.top) * scale;
      const footer = logo.getBoundingClientRect();
      const endX = (footer.left + footer.width / 2 - bounds.left) * scale;
      const endY = (footer.top + footer.height / 2 - bounds.top) * scale - top;
      const carY = (car.getBoundingClientRect().top - bounds.top) * scale - top;
      const guideEnd = (car.getBoundingClientRect().bottom - bounds.top) * scale - top;
      const parcelY = (parcel.getBoundingClientRect().top - bounds.top) * scale - top;
      if (!(endY > parcelY && parcelY > carY && carY > 0)) return;

      const right = width - Math.max(width < 600 ? 19 : 20, (width - 1240) / 2);
      const left = width - right;
      const startX = width * .22;
      const crossing = guideEnd + (parcelY - guideEnd) / 2;
      const route = [
        `M ${startX} 0`,
        `C ${startX} 70 ${right} 32 ${right} ${carY * .56}`,
        `S ${right - 15} ${carY * .86} ${right} ${carY - 8}`,
        `C ${right} ${carY + 110} ${right + 7} ${guideEnd - 52} ${right} ${guideEnd - 12}`,
        `C ${right - 14} ${crossing} ${width * .77} ${crossing} ${width / 2} ${crossing}`,
        `S ${left} ${crossing} ${left} ${parcelY + 8}`,
        `C ${left} ${parcelY + 110} ${left + 18} ${endY - 250} ${left} ${endY - 115}`,
        `C ${left} ${endY - 45} ${endX + 43} ${endY - 82} ${endX} ${endY}`,
      ].join(" ");

      track.style.top = `${top}px`;
      track.style.height = `${endY}px`;
      track.style.setProperty("--route", `path("${route}")`);
      trail.current.setAttribute("d", route);
      const carAt = carY / endY * 100;
      const parcelAt = parcelY / endY * 100;
      track.style.setProperty("--car-start", `${Math.max(0, carAt - 7)}%`);
      track.style.setProperty("--car-end", `${carAt + 1}%`);
      track.style.setProperty("--parcel-start", `${parcelAt - 7}%`);
      track.style.setProperty("--parcel-end", `${parcelAt + 1}%`);
      track.dataset.ready = "true";
    }

    const observer = new ResizeObserver(measure);
    [page, main, ribbons, car, parcel].forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={journey} className={styles.track} aria-hidden="true">
      <svg className={styles.trail} width="100%" height="100%">
        <path ref={trail} pathLength="100" />
      </svg>
      <div className={styles.traveler}>
        <svg className={styles.shape} viewBox="0 0 80 80">
          <path className={styles.outline} d={planeOutline} />
          <path className={styles.crease} d="M22 42H57" />
          <path className={styles.windows} d="M25 37L30 28H41L49 37Z M12 48H18 M62 48H68" />
          <path className={styles.tape} d="M36 17H44V38H36Z M23 57H34" />
        </svg>
        <span className={styles.logo}>
          <Image src="/images/logos/logounishare1.webp" width={44} height={44} alt="" />
        </span>
      </div>
    </div>
  );
}
