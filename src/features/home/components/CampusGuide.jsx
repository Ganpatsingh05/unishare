"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ActionArrowRight,
  ArtBookmark,
  ArtStar,
  ControlArrowRight,
  ControlArrowUpRight,
  ControlChevronDown,
  ControlChevronLeft,
  ControlChevronRight,
} from "@components/ui/interfaceIcons";
import { FEATURES } from "@components/layout/header/navConfig";
import { SLIDES, TOUR } from "../homeData";
import { BrandInk, RING } from "./brandKit";
import { turnPaper } from "./turnPaper";
import styles from "./CampusGuide.module.css";

const pages = FEATURES.map(feature => ({
  ...feature,
  ...TOUR.find(stop => stop.key === feature.key),
  photo: SLIDES.find(slide => slide.key === feature.key)?.image,
}));

function IndexPage({ selected, dark, onSelect }) {
  return (
    <div className={styles.index}>
      <ArtBookmark aria-hidden className={styles.bookmark} color="#FFD24C" />
      <h2 id={onSelect ? "hm-features" : undefined} className="text-[clamp(2rem,4vw,3.6rem)] font-extrabold leading-none tracking-[-0.05em]">
        Your campus <BrandInk dark={dark}>guide</BrandInk>
      </h2>
      {onSelect && (
        <div className={styles.picker}>
          <button type="button" aria-label="Previous service" disabled={selected === 0}
            onClick={() => onSelect(selected - 1)}><ControlChevronLeft aria-hidden size={20} /></button>
          <label>
            <select aria-label="Choose a campus service" aria-controls="guide-page" value={selected}
              onChange={event => onSelect(Number(event.target.value))}>
              {pages.map(({ key, label }, i) => <option key={key} value={i}>{label}</option>)}
            </select>
            <ControlChevronDown aria-hidden size={18} />
          </label>
          <button type="button" aria-label="Next service" disabled={selected === last}
            onClick={() => onSelect(selected + 1)}><ControlChevronRight aria-hidden size={20} /></button>
        </div>
      )}
      <div className={styles.list} role="group" aria-label="Choose a campus service">
        {pages.map(({ key, label, icon: Symbol }, i) => (
          <button type="button" key={key} className={RING} aria-pressed={selected === i}
            aria-controls="guide-page" onClick={() => onSelect?.(i)}>
            <Symbol aria-hidden size={22} />
            {label}
            {selected === i && <ControlArrowRight aria-hidden className={styles.arrow} size={22} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function ServicePage({ number }) {
  const { icon: Icon, label, photo, title, body, actions, ink } = pages[number];
  return (
    <div className={styles.page}>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[var(--h-muted)]">
        <span className="flex items-center gap-2"><Icon aria-hidden size={18} />{label}</span>
        <span>0{number + 1} / 08</span>
      </div>
      <div className={styles.print}>
        {photo ? (
          <Image key={photo} loading="lazy" src={photo} alt="" fill sizes="(min-width: 1100px) 460px, (min-width: 740px) 40vw, 88vw" className="object-cover" />
        ) : (
          <div aria-hidden className={styles.poster} style={{ backgroundColor: ink[0] }}>
            <Icon size={116} aria-hidden />
          </div>
        )}
        <ArtStar className={styles.star} aria-hidden color="#FFD24C" />
      </div>
      <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-extrabold leading-[1.08] tracking-[-0.035em]">{title}</h3>
      <p className="mt-3 text-base leading-relaxed text-[var(--h-muted)]">{body}</p>
      <div className={styles.actions}>
        {actions.map(({ href, label }, i) => (
          <Link key={href} href={href} className={RING}>
            {label}{i ? <ControlArrowUpRight aria-hidden size={18} /> : <ActionArrowRight aria-hidden size={18} />}
          </Link>
        ))}
      </div>
    </div>
  );
}

const last = pages.length - 1;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function nextTurn(selected, target) {
  if (selected === target || reducedMotion()) return { selected: target };
  return { selected, target };
}

export default function CampusGuide({ dark }) {
  const [state, setPage] = useState({ selected: 0 });
  const { selected, target, dragging, preview } = state;
  const turning = target !== undefined && target !== selected;
  const forward = target > selected;
  // The next service's index is printed on the back of a forward-turning sheet.
  const stationaryIndex = forward || preview ? selected : target ?? selected;
  const sheetIndex = preview && !forward ? selected : target;
  const paper = useRef(null);
  const animation = useRef(null);
  const gesture = useRef(null);

  useLayoutEffect(() => {
    if (!turning) return;
    const g = gesture.current;
    const controller = turnPaper(paper.current, selected, target, dragging ? (g ?? {}) : null);
    animation.current = controller;
    if (dragging && g) controller.seek(g);
    else if (dragging) controller.peek(true);
    else controller.play(true, () => setPage({ selected: target }));
    return () => {
      controller.destroy();
      animation.current = null;
    };
  }, [turning, forward, selected, target, dragging]);

  function hover(event, number) {
    if (event.pointerType !== "mouse" || event.buttons || gesture.current || reducedMotion() ||
        window.matchMedia("(max-width: 739px)").matches) return;
    if (turning && !preview) return;
    if (number === target) animation.current?.peek(true);
    else setPage({ selected, target: number, dragging: true, preview: true });
  }

  function unhover(number) {
    if (preview && number === target && !gesture.current) {
      animation.current?.peek(false, () => setPage({ selected }));
    }
  }

  function select(number) {
    if (gesture.current) return;
    if (preview && number === target) {
      setPage({ selected, target, dragging: true });
      animation.current.play(true, () => setPage({ selected: number }));
      return;
    }
    if (number === (target ?? selected)) return;
    setPage(nextTurn(animation.current?.currentPage() ?? selected, number));
  }

  function start(event) {
    if ((turning && !preview) || !event.isPrimary || event.button !== 0 || event.target.closest("a")) return;
    const corner = event.target.closest("[data-corner]");
    if (preview && (!corner || selected + Number(corner.dataset.corner) !== target)) return;
    if (!corner && event.pointerType === "mouse" && window.matchMedia("(min-width: 740px)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      corner: Number(corner?.dataset.corner), width: bounds.width,
      grab: preview ? animation.current.grab() : null,
      left: corner && corner.dataset.corner === "-1"
        ? corner.getBoundingClientRect().left : bounds.left,
      right: bounds.right, bottom: bounds.bottom,
      height: bounds.height,
      startTime: event.timeStamp, progress: 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = g.x - event.clientX;
    const dy = g.y - event.clientY;
    if (!g.direction) {
      if (Math.hypot(dx, dy) < (g.grab ? 2 : 7)) return;
      if (!g.corner && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      g.direction = g.corner || Math.sign(dx);
      g.to = selected + g.direction;
      if (g.to < 0 || g.to > last) {
        gesture.current = null;
        return;
      }
    }
    // On a spread only travel toward the spine commits the turn.
    const topBound = g.corner && window.matchMedia("(max-width: 739px)").matches;
    g.distance = Math.max(dx * g.direction, topBound ? dy : 0);
    g.verticalProgress = dy / g.height;
    g.dx = g.grab ? dx : (g.direction > 0 ? g.right : g.left) - event.clientX;
    g.dy = g.grab ? dy : g.bottom - event.clientY;
    g.progress = Math.max(0.001, Math.min(0.999, dx * g.direction / g.width));
    if (!g.started) {
      g.started = true;
      if (g.grab) {
        animation.current.seek(g);
        setPage({ selected, target: g.to, dragging: true });
      } else if (!reducedMotion()) setPage({ ...nextTurn(selected, g.to), dragging: true });
    } else {
      animation.current?.seek(g);
    }
  }

  function release(event) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    gesture.current = null;
    if (!g.started) {
      // Pointer capture sends the click to the article, not the folded corner.
      if (g.corner && event.type === "pointerup") select(selected + g.corner);
      else if (g.grab) unhover(g.to ?? target);
      return;
    }
    const speed = g.distance / Math.max(1, event.timeStamp - g.startTime);
    const commit = event.type === "pointerup" &&
      (g.distance >= g.width * 0.26 || (g.distance > 32 && speed > 0.45));
    const finish = () => setPage({ selected: commit ? g.to : selected });
    if (animation.current) animation.current.play(commit, finish);
    else finish();
  }

  return (
    <section id="features" aria-labelledby="hm-features" className="mx-auto w-full max-w-[1190px] scroll-mt-24 px-3 text-[var(--h-text)] sm:px-6">
      <div className={styles.book} data-dark={dark}>
        <IndexPage selected={stationaryIndex} dark={dark} onSelect={select} />
        <div aria-hidden className={styles.binding}>
          {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
        </div>
        <article id="guide-page" className={styles.stack} aria-label="Campus guide page"
          onPointerDown={start} onPointerMove={move} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release}>
          <div className={styles.content} inert={turning && !preview} aria-live="polite" aria-busy={turning && !preview}>
            <ServicePage number={forward && !preview ? target : selected} />
          </div>
          {turning && (
            <div aria-hidden="true" inert className={styles.turn}>
              {preview && forward && <ServicePage number={target} />}
              <div key={target} ref={paper} className={styles.paper}>
                <div className={styles.leaf}>
                  <ServicePage number={forward ? selected : target} />
                </div>
                <div hidden><IndexPage selected={sheetIndex} dark={dark} /></div>
              </div>
            </div>
          )}
          {(!turning || preview) && [-1, 1].map(direction => {
            const to = selected + direction;
            if (!pages[to]) return null;
            const label = direction === 1 ? "Next page" : "Previous page";
            return (
              <button key={direction} type="button" data-corner={direction}
                data-preview={preview && target === to}
                onPointerEnter={event => hover(event, to)} onPointerLeave={() => unhover(to)}
                className={styles.corner + " " + RING} aria-label={label + ", " + pages[to].label}
                title={label + " · Drag or click"} onClick={() => select(to)}>
                <ControlArrowRight aria-hidden size={16} />
              </button>
            );
          })}
        </article>
      </div>
    </section>
  );
}
