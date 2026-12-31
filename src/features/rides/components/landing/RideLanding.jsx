"use client";

import dayjs from "dayjs";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Box from "@mui/material/Box";
import { useInView } from "framer-motion";
import RideThemeBridge, { useRideTokens } from "../../theme/RideThemeBridge";
import { ridePageFrameSx } from "../../theme/rideTokens";
import useRideFeedback, { RideFeedbackProvider } from "../../hooks/useRideFeedback";
import useRideFeed from "../../hooks/useRideFeed";
import { RIDE_STRINGS } from "../../constants/rideStrings";
import { clampSeats } from "./hero/SeatsField";
import { LANDING_DRAFT_KEY, postHrefForForm } from "../../utils/rideLinks";
import CommandHero from "./hero/CommandHero";
import LiveStrip from "./rides/LiveStrip";
import PostRideFab from "./PostRideFab";

// Below-the-fold sections are code-split. Placeholders reserve their height
// so nothing shifts when they arrive.
const ManageHub = dynamic(() => import("./manage/ManageHub"), {
  ssr: false,
  loading: () => <Box aria-hidden sx={{ minHeight: { xs: 420, md: 460 } }} />,
});
const RecentRides = dynamic(() => import("./rides/RecentRides"), {
  ssr: false,
  loading: () => <Box aria-hidden sx={{ minHeight: { xs: 460, md: 520 } }} />,
});

const INITIAL_FORM = { mode: "find", from: "", to: "", date: null, time: null, seats: 1 };

function readLandingDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(LANDING_DRAFT_KEY));
    if (!draft || typeof draft.from !== "string" || typeof draft.to !== "string") return INITIAL_FORM;
    const mode = draft.mode === "post" ? "post" : "find";
    const date = draft.date && dayjs(draft.date);
    const time = draft.time && dayjs(`2000-01-01T${draft.time}`);
    return {
      mode,
      from: draft.from,
      to: draft.to,
      date: date?.isValid() ? date : null,
      time: time?.isValid() ? time : null,
      seats: clampSeats(draft.seats, mode),
    };
  } catch {
    return INITIAL_FORM;
  }
}

/**
 * Page-width column. Pass `labelledBy` only when the child does not render
 * its own labelled <section>, so no landmark is duplicated.
 */
function Section({ children, labelledBy, sx }) {
  const t = useRideTokens();
  return (
    <Box
      component={labelledBy ? "section" : "div"}
      aria-labelledby={labelledBy}
      sx={{
        ...ridePageFrameSx(t.layout),
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function LandingContent() {
  const { notify } = useRideFeedback();
  const [form, setForm] = useState(readLandingDraft);

  // The landing form has no URL parameters. Keep it in this tab through sign-in.
  useEffect(() => {
    if (form === INITIAL_FORM) return;
    try {
      sessionStorage.setItem(LANDING_DRAFT_KEY, JSON.stringify({
        ...form,
        date: form.date?.format("YYYY-MM-DD"),
        time: form.time?.format("HH:mm"),
      }));
    } catch {
      // Posting still carries the trip through the URL when storage is disabled.
    }
  }, [form]);

  const onFormChange = useCallback((patch) => setForm((prev) => ({ ...prev, ...patch })), []);

  const onRequestResult = useCallback(
    (ride, result) => {
      notify(
        result.success
          ? { message: RIDE_STRINGS.recent.requestSent(ride.driverName), tone: "success" }
          : { message: result.error || RIDE_STRINGS.recent.requestFailed, tone: "error" }
      );
    },
    [notify]
  );
  const feed = useRideFeed({ onRequestResult });

  const heroRef = useRef(null);
  const endRef = useRef(null);
  const heroInView = useInView(heroRef, { amount: 0.25 });
  const endInView = useInView(endRef, { amount: 0 });
  const postHref = postHrefForForm(form);

  return (
    <Box component="main">
      <Box ref={heroRef}>
        <Section sx={{ pt: { xs: 1, md: 2 } }}>
          <CommandHero form={form} onFormChange={onFormChange} rides={feed.rides} />
        </Section>
      </Box>

      {feed.stats ? (
        <Box>
          <Section labelledBy="rs-live-title" sx={{ mt: { xs: 3, md: 4 } }}>
            <LiveStrip stats={feed.stats} />
          </Section>
        </Box>
      ) : null}

      <Section labelledBy="rs-recent-title" sx={{ mt: { xs: 5, md: 8 } }}>
        <RecentRides feed={feed} postHref={postHref} />
      </Section>

      <Section sx={{ mt: { xs: 5, md: 8 }, mb: { xs: 5, md: 8 } }}>
        <ManageHub />
      </Section>

      <Box ref={endRef} aria-hidden sx={{ height: "1px" }} />
      <PostRideFab href={postHref} suppressed={heroInView || endInView} />
    </Box>
  );
}

/** Ride-share landing page body. The route page renders the footer after it. */
export default function RideLanding() {
  return (
    <RideThemeBridge>
      <RideFeedbackProvider>
        <LandingContent />
      </RideFeedbackProvider>
    </RideThemeBridge>
  );
}
