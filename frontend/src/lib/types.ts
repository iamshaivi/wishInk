export type MediaStatus = "Ongoing" | "Completed" | "Plan to Watch" | "On Hold";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  createdAt: string;
}

export interface TabGroup {
  id: string;
  name: string;
  color: string;
  collapsed: boolean;
}

export interface CategoryTab {
  id: string;
  name: string;
  description: string;
  groupId: string;
  custom: boolean;
}

export interface MediaCard {
  id: string;
  title: string;
  alternateTitles: string[];
  category: string;
  status: MediaStatus;
  progressCurrent: number;
  progressTotal: number;
  unitLabel: string;
  rating: number;
  year: number;
  posterUrl: string;
  synopsis: string;
  notes: string;
  favorite: boolean;
  upNext: boolean;
}

export interface WorkspaceData {
  ownerId: string;
  activeTabId: string;
  tabGroups: TabGroup[];
  tabs: CategoryTab[];
  cards: MediaCard[];
}
