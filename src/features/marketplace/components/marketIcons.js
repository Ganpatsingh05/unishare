import {
  ArtBike,
  ArtBook,
  ArtGamepad,
  ArtHeadphones,
  ArtLaptop,
  ArtPackage,
  ArtSofa,
} from "@components/ui/interfaceIcons";
import { MarketplaceIcon } from "@components/ui/featureIcons";

const ICONS = {
  all: MarketplaceIcon,
  electronics: ArtLaptop,
  books: ArtBook,
  furniture: ArtSofa,
  accessories: ArtHeadphones,
  cycles: ArtBike,
  gaming: ArtGamepad,
  other: ArtPackage,
};
export const categoryIcon = (key) => ICONS[key] || ArtPackage;

// Condition colours: light, dark.
const CONDITION_COLORS = {
  new: ["#13795B", "#4FD1A5"],
  "like-new": ["#1D6FE0", "#7CB8FF"],
  good: ["#0F766E", "#5EEAD4"],
  fair: ["#9A5600", "#FFC46B"],
  damaged: ["#B4232B", "#FF8A93"],
};
export const conditionColor = (key, dark) => (CONDITION_COLORS[key] || CONDITION_COLORS.good)[dark ? 1 : 0];
