"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import { RidesIcon } from "@components/ui/featureIcons";
import { useRideTokens } from "../theme/RideThemeBridge";
import { RIDE_ROUTES } from "../utils/rideLinks";

const pages = [
  ["home", "Rides"],
  ["find", "Browse"],
  ["post", "Offer a ride"],
  ["manage", "My rides"],
];

export default function RideHeader({ page, title, lead, titleId, postHref, children }) {
  const t = useRideTokens();
  const c = t.color;
  const links = { ...RIDE_ROUTES, post: postHref || RIDE_ROUTES.post };
  return (
    <Box component="header" sx={{ mb: { xs: 2.5, md: 3.5 } }}>
      <Box component="nav" aria-label="Ride sharing" sx={{
        display: { xs: "grid", sm: "flex" }, alignItems: "center",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))", columnGap: { xs: 0, sm: 4 },
        borderBottom: `1px solid ${c.borderStrong}`, mb: { xs: 2, md: 3 },
      }}>
        {pages.map(([key, label]) => (
          <Box key={key} component={Link} href={links[key]} aria-current={page === key ? "page" : undefined}
            sx={{
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 0.75,
              minHeight: 46, px: { xs: 0, sm: 0.5 }, whiteSpace: "nowrap", fontSize: { xs: "clamp(12px, 3.45vw, 14px)", sm: 15 },
              fontWeight: 700, color: c.textSecondary, textDecoration: "none",
              borderBottom: "3px solid transparent", mb: "-1px",
              "&[aria-current]": { color: c.accentText, borderColor: c.accentText },
              "&:hover": { color: c.accentText },
              "&:focus-visible": { outline: `2px solid ${c.focus}`, outlineOffset: 2 },
            }}
          >
            {key === "home" && <RidesIcon aria-hidden size={17} />}
            {label}
          </Box>
        ))}
      </Box>
      <Box sx={{
        position: "relative",
        pl: { xs: 1.5, md: 2.5 },
        "&::before": {
          content: '""',
          position: "absolute",
          insetBlock: 3,
          left: 0,
          width: 3,
          borderRadius: 3,
          background: `linear-gradient(180deg, ${c.accentText} 75%, ${c.driver} 75%)`,
        },
      }}>
        <Box component="h1" id={titleId} sx={{
          m: 0, color: c.text,
          fontFamily: t.typography.family, fontWeight: t.typography.displayWeight,
          letterSpacing: t.typography.displayTracking, lineHeight: 1.1,
          fontSize: { xs: "clamp(24px, 6.6vw, 32px)", sm: 36, md: 46, lg: 52 },
          overflowWrap: "anywhere", textWrap: "balance",
        }}>{title}</Box>
        <Box component="p" sx={{
          m: 0, mt: 0.75, maxWidth: "68ch",
          color: c.textSecondary, fontSize: { xs: 14, sm: 16 }, lineHeight: 1.5, textWrap: "pretty",
        }}>{lead}</Box>
      </Box>
      {children && <Box sx={{ mt: 2 }}>{children}</Box>}
    </Box>
  );
}
