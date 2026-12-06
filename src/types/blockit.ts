export type NavTab = 'timer' | 'bags' | 'targets' | 'enforcer';

export type TargetKind = 'website' | 'windows_app' | 'both';

export type TargetCategory = 'social' | 'messaging' | 'video' | 'gaming' | 'custom';

export interface BlockTarget {
  id: string;
  name: string;
  kind: TargetKind;
  domains: string[];
  exeNames: string[];
  brandKey: string;
  category: TargetCategory;
  isBuiltIn?: boolean;
}

export interface BagConfig {
  id: 1 | 2 | 3;
  label: string;
  /** 6 slots: string target ID when populated, null when empty unlocked slot */
  slots: (string | null)[];
  /** Number of unlocked slots out of 6 (remaining slots show coral padlock until unlocked) */
  unlockedCount: number;
}

export interface FocusSession {
  active: boolean;
  bagId: 1 | 2 | 3;
  durationMinutes: number;
  remainingSeconds: number;
  startedAt: number | null;
  endsAt: number | null;
}

export interface FocusStats {
  totalFocusMinutes: number;
  completedSessions: number;
  blockedAttempts: number;
  /** Focus minutes per day Mon..Sun */
  dailyMinutes: number[];
}

export interface BlockitState {
  activeTab: NavTab;
  selectedBagId: 1 | 2 | 3;
  durationMinutes: number;
  customLocked: boolean;
  customMinutes: number;
  parachutes: number;
  targets: BlockTarget[];
  bags: BagConfig[];
  session: FocusSession;
  stats: FocusStats;
}
