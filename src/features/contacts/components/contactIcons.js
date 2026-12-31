import {
  ArtBuildings,
  ArtGraduationCap,
  ArtHostel,
  ArtSiren,
  ArtUser,
  ArtUsersThree,
} from "@components/ui/interfaceIcons";
import { ContactsIcon } from "@components/ui/featureIcons";

const ICONS = {
  all: ContactsIcon,
  emergency: ArtSiren,
  administration: ArtBuildings,
  academics: ArtGraduationCap,
  hostel: ArtHostel,
  student: ArtUsersThree,
};

export const categoryIcon = (key) => ICONS[key] || ArtUser;
