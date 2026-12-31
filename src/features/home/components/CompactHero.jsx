"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ActionArrowRight,
  ControlArrowRight,
  ControlChevronLeft,
  ControlChevronRight,
} from "@components/ui/interfaceIcons";
import { SearchIcon } from "@components/ui/navigationIcons";
import { SLIDES } from "../homeData";
import styles from "./CompactHero.module.css";

export default function CompactHero() {
  const [current, setCurrent] = useState(0);
  const swipe = useRef(null);
  const slide = SLIDES[current];
  const shift = step => setCurrent(i => (i + step + SLIDES.length) % SLIDES.length);

  function finishSwipe(event) {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) {
      shift(dx < 0 ? 1 : -1);
    }
  }

  return (
    <section className={styles.hero} aria-labelledby="hm-title">
      <div className={styles.intro}>
        <h1 id="hm-title">Your campus,<br /><span>shared.</span></h1>
        <p>Find a ride, share notes or pass on a textbook. Connect with students on your campus.</p>
        <button className={styles.search} aria-label="Search UniShare"
          onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}>
          <SearchIcon size={20} aria-hidden /> Search UniShare
          <span><ControlArrowRight size={18} aria-hidden /></span>
        </button>
        <p className={styles.facts}>Free to use <span aria-hidden>·</span> No app to download</p>
      </div>
      <div className={styles.story} role="region" aria-roledescription="carousel" aria-label="UniShare highlights">
        <div className={styles.picture}
          onPointerDown={e => {
            swipe.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={finishSwipe}>
          <Image key={slide.key} src={slide.image} fill sizes="(min-width: 740px) 45vw, (min-width: 520px) 480px, 92vw"
            alt="" draggable={false} priority={current === 0} className="object-cover" />
        </div>
        <div className={styles.toolbar}>
          <span aria-live="polite">{slide.label}</span>
          <span className={styles.count}>{current + 1} / {SLIDES.length}</span>
          <button aria-label="Previous highlight" onClick={() => shift(-1)}><ControlChevronLeft size={20} /></button>
          <button aria-label="Next highlight" onClick={() => shift(1)}><ControlChevronRight size={20} /></button>
        </div>
        <h2>{slide.lines.join(" ")}</h2>
        {slide.primary ? (
          <div className={styles.links}>
            <Link href={slide.primary.href}>{slide.primary.label}<ActionArrowRight size={16} /></Link>
            <Link href={slide.secondary.href}>{slide.secondary.label}</Link>
          </div>
        ) : <p>{slide.body}</p>}
      </div>
    </section>
  );
}
