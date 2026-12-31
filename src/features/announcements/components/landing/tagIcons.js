import {
  ArtGraduationCap,
  ArtHashtag,
  ArtMessageCircle,
  ArtPartyPopper,
  ArtSiren,
  ArtUsersThree,
} from "@components/ui/interfaceIcons";
import { AnnouncementsIcon } from "@components/ui/featureIcons";

export const TAG_ICONS = {
  all: AnnouncementsIcon,
  general: ArtMessageCircle,
  events: ArtPartyPopper,
  academics: ArtGraduationCap,
  alerts: ArtSiren,
  clubs: ArtUsersThree,
};

export const tagIcon = (tag) => TAG_ICONS[tag] || ArtHashtag;
