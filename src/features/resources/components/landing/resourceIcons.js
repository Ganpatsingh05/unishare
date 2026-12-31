import {
  ArtBookmark,
  ArtBuildings,
  ArtDocuments,
  ArtFileText,
  ArtGraduationCap,
  ArtGrid,
  ArtLink,
  ArtPlayCircle,
  ArtRulerPen,
  ArtVideoLibrary,
} from "@components/ui/interfaceIcons";
import { ResourcesIcon } from "@components/ui/featureIcons";

const CATEGORY_ICONS = {
  all: ResourcesIcon,
  academics: ArtGraduationCap,
  tools: ArtRulerPen,
  campus: ArtBuildings,
  docs: ArtDocuments,
  media: ArtVideoLibrary,
};

export const TYPE_ICONS = {
  all: ArtGrid,
  link: ArtLink,
  pdf: ArtFileText,
  doc: ArtFileText,
  video: ArtPlayCircle,
};

export const categoryIcon = (key) => CATEGORY_ICONS[key] || ArtBookmark;
export const typeIcon = (key) => TYPE_ICONS[key] || ArtLink;

// Spine and stripe colours per category (light, dark).
const PALETTE = {
  academics: ["#1D6FE0", "#4EA3FF"],
  tools: ["#C2410C", "#FB923C"],
  campus: ["#0F766E", "#2DD4BF"],
  docs: ["#6D28D9", "#A78BFA"],
  media: ["#BE185D", "#F472B6"],
};
export function categoryColor(key, dark) {
  const pair = PALETTE[key] || ["#475569", "#94A3B8"];
  return dark ? pair[1] : pair[0];
}
