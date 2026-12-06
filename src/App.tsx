import React, { useEffect, useMemo, useState } from 'react';
import { Globe, Maximize2, Minimize2, Monitor, Plus, Shield } from 'lucide-react';
import {
  BlockitWordmark,
  BrandAppTile,
  NavBagIcon,
  NavGridIcon,
  NavStatsIcon,
  NavStopwatchIcon,
  ParachuteBadgeIcon,
} from './components/BlockitArtwork';
import { TimerScreen } from './components/TimerScreen';
import { BagsScreen } from './components/BagsScreen';
import { TargetsScreen } from './components/TargetsScreen';
import { WindowsEnforcerScreen } from './components/WindowsEnforcerScreen';
import { BlockShieldModal, CustomDurationModal, SlotPickerModal } from './components/Modals';
import type { BagConfig, BlockTarget, BlockitState, NavTab } from './types/blockit';
import {
  DEFAULT_BAGS,
  DEFAULT_TARGETS,
  assignTargetToBagSlot,
  clampDurationMinutes,
  getActiveBag,
  getBagTargets,
  getInitialSession,
  normalizeDomain,
  normalizeExeName,
  toggleTargetInBag,
  unlockBagSlot,
} from './utils/blockerLogic';

const STORAGE_KEY = 'blockit-windows-state-v1';

function getInitialState(): BlockitState {
  const defaultState: BlockitState = {
    activeTab: 'timer',
    selectedBagId: 1,
    durationMinutes: 76, // 01:16 matching Blockit reference LCD
    customLocked: true,
    customMinutes: 720, // 12:00 matching Blockit reference tile
    parachutes: 0,
    targets: DEFAULT_TARGETS,
    bags: DEFAULT_BAGS,
    session: getInitialSession(),
    stats: {
      totalFocusMinutes: 195,
      completedSessions: 4,
      blockedAttempts: 11,
      dailyMinutes: [30, 45, 20, 60, 15, 25, 45],
    },
  };

  if (typeof window === 'undefined') return defaultState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<BlockitState>;
    const restoredSession = parsed.session ?? defaultState.session;
    // Reconcile wall-clock remaining time if a session was active across reload
    if (restoredSession.active && restoredSession.endsAt) {
      const secsLeft = Math.max(0, Math.ceil((restoredSession.endsAt - Date.now()) / 1000));
      if (secsLeft <= 0) {
        restoredSession.active = false;
        restoredSession.remainingSeconds = 0;
        restoredSession.startedAt = null;
        restoredSession.endsAt = null;
      } else {
        restoredSession.remainingSeconds = secsLeft;
      }
    }

    return {
      ...defaultState,
      ...parsed,
      targets: Array.isArray(parsed.targets) && parsed.targets.length > 0 ? parsed.targets : DEFAULT_TARGETS,
      bags: Array.isArray(parsed.bags) && parsed.bags.length === 3 ? parsed.bags : DEFAULT_BAGS,
      session: restoredSession,
    };
  } catch {
    return defaultState;
  }
}

export default function App() {
  const [state, setState] = useState<BlockitState>(getInitialState);
  const [compactMode, setCompactMode] = useState(false);
  const [slotModal, setSlotModal] = useState<{ bagId: 1 | 2 | 3; slotIndex: number } | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [shieldTarget, setShieldTarget] = useState<BlockTarget | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Quick-add input inside Windows Desktop Companion panel
  const [companionKind, setCompanionKind] = useState<'website' | 'windows_app'>('website');
  const [companionInput, setCompanionInput] = useState('');
  const [companionError, setCompanionError] = useState('');

  // Persist state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Live countdown ticker
  useEffect(() => {
    if (!state.session.active) return;

    const timer = window.setInterval(() => {
      setState((prev) => {
        if (!prev.session.active) return prev;
        const nextRemaining = prev.session.endsAt
          ? Math.max(0, Math.ceil((prev.session.endsAt - Date.now()) / 1000))
          : Math.max(0, prev.session.remainingSeconds - 1);

        if (nextRemaining <= 0) {
          const updatedDaily = [...prev.stats.dailyMinutes];
          updatedDaily[6] = (updatedDaily[6] ?? 0) + prev.session.durationMinutes;
          return {
            ...prev,
            session: {
              ...prev.session,
              active: false,
              remainingSeconds: prev.durationMinutes * 60,
              startedAt: null,
              endsAt: null,
            },
            stats: {
              ...prev.stats,
              totalFocusMinutes: prev.stats.totalFocusMinutes + prev.session.durationMinutes,
              completedSessions: prev.stats.completedSessions + 1,
              dailyMinutes: updatedDaily,
            },
          };
        }

        return {
          ...prev,
          session: {
            ...prev.session,
            remainingSeconds: nextRemaining,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [state.session.active]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(id);
  }, [notice]);

  const activeBag = useMemo(
    () => getActiveBag(state.bags, state.selectedBagId),
    [state.bags, state.selectedBagId],
  );

  const activeTargets = useMemo(
    () => getBagTargets(activeBag, state.targets),
    [activeBag, state.targets],
  );

  const setActiveTab = (tab: NavTab) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  };

  const handleChangeDuration = (minutes: number) => {
    const clamped = clampDurationMinutes(minutes);
    setState((prev) => ({
      ...prev,
      durationMinutes: clamped,
      session: prev.session.active
        ? prev.session
        : { ...prev.session, durationMinutes: clamped, remainingSeconds: clamped * 60 },
    }));
  };

  const handleStartSession = () => {
    if (activeTargets.length === 0) {
      setNotice(`Add at least 1 website or app to ${activeBag.label} before locking.`);
      setState((prev) => ({ ...prev, activeTab: 'targets' }));
      return;
    }
    const now = Date.now();
    const totalSeconds = state.durationMinutes * 60;
    setState((prev) => ({
      ...prev,
      session: {
        active: true,
        bagId: prev.selectedBagId,
        durationMinutes: prev.durationMinutes,
        remainingSeconds: totalSeconds,
        startedAt: now,
        endsAt: now + totalSeconds * 1000,
      },
    }));
    setNotice(`${activeBag.label} locked for Windows (${activeTargets.length} targets).`);
  };

  const handleUseParachute = () => {
    if (!state.session.active) return;
    if (state.parachutes <= 0) {
      setNotice('You have 0 Parachutes. Add a Parachute in Bags to unlock early.');
      return;
    }
    setShieldTarget(null);
    setState((prev) => ({
      ...prev,
      parachutes: Math.max(0, prev.parachutes - 1),
      session: {
        ...prev.session,
        active: false,
        remainingSeconds: prev.durationMinutes * 60,
        startedAt: null,
        endsAt: null,
      },
    }));
    setNotice('Parachute deployed. Windows block session ended.');
  };

  const handleSelectBag = (bagId: 1 | 2 | 3) => {
    if (state.session.active) {
      setNotice('Unlock or finish your active session before switching Bags.');
      return;
    }
    setState((prev) => ({ ...prev, selectedBagId: bagId }));
  };

  const handleAddParachutes = (amount: number) => {
    setState((prev) => ({ ...prev, parachutes: prev.parachutes + amount }));
    setNotice(`Added +${amount} Parachute${amount > 1 ? 's' : ''} to your Windows wallet.`);
  };

  const handleAssignSlot = (bagId: 1 | 2 | 3, slotIndex: number, targetId: string | null) => {
    setState((prev) => ({
      ...prev,
      bags: assignTargetToBagSlot(prev.bags, bagId, slotIndex, targetId),
    }));
    setSlotModal(null);
  };

  const handleToggleTargetInBag = (bagId: 1 | 2 | 3, targetId: string) => {
    setState((prev) => ({
      ...prev,
      bags: toggleTargetInBag(prev.bags, bagId, targetId),
    }));
  };

  const handleAddCustomTarget = (name: string, domain: string, exeName: string) => {
    const newId = `custom-${Date.now()}`;
    const newTarget: BlockTarget = {
      id: newId,
      name,
      kind: domain && exeName ? 'both' : exeName ? 'windows_app' : 'website',
      domains: domain ? [domain] : [],
      exeNames: exeName ? [exeName] : [],
      brandKey: exeName ? 'exe' : 'web',
      category: 'custom',
    };

    setState((prev) => ({
      ...prev,
      targets: [newTarget, ...prev.targets],
      bags: toggleTargetInBag(prev.bags, prev.selectedBagId, newId),
    }));
    setNotice(`Added ${domain || exeName} to ${activeBag.label}.`);
  };

  const handleTriggerBlockShield = (target: BlockTarget) => {
    if (!state.session.active) {
      setNotice(`Start the timer first to enforce the Windows shield for ${target.name}.`);
      return;
    }
    setState((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        blockedAttempts: prev.stats.blockedAttempts + 1,
      },
    }));
    setShieldTarget(target);
  };

  const handleCompanionAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setCompanionError('');
    if (companionKind === 'website') {
      const domain = normalizeDomain(companionInput);
      if (!domain) {
        setCompanionError('Enter a valid domain (e.g. youtube.com or x.com).');
        return;
      }
      const label = domain.split('.')[0];
      handleAddCustomTarget(label.charAt(0).toUpperCase() + label.slice(1), domain, '');
      setCompanionInput('');
    } else {
      const exe = normalizeExeName(companionInput);
      if (!exe) {
        setCompanionError('Enter a valid Windows app (e.g. WhatsApp.exe or Discord.exe).');
        return;
      }
      handleAddCustomTarget(exe.replace(/\.exe$/i, ''), '', exe);
      setCompanionInput('');
    }
  };

  const slotModalBag: BagConfig | undefined = slotModal
    ? state.bags.find((b) => b.id === slotModal.bagId)
    : undefined;

  return (
    <div
      className="min-h-screen w-full bg-[#D8D8D5] flex flex-col items-center justify-center p-0 sm:p-4 lg:p-6"
      data-state={state.session.active ? 'active' : 'idle'}
    >
      {/* Windows PC Application Window Frame */}
      <div
        className={`w-full min-h-screen sm:min-h-0 bg-[#E9E9E8] sm:rounded-[30px] sm:border sm:border-black/10 sm:shadow-[0_24px_60px_-18px_rgba(45,40,36,0.22)] transition-all overflow-hidden flex flex-col ${
          compactMode ? 'sm:max-w-[428px]' : 'sm:max-w-[428px] lg:max-w-[920px]'
        }`}
      >
        {/* Subtle Windows PC Title Strip (Desktop only) */}
        <div className="hidden sm:flex items-center justify-between px-5 pt-3 pb-1 text-[11px] text-[#7C7672]">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#4A433F]">blockit</span>
            <span aria-hidden="true">·</span>
            <span>Windows PC Focus &amp; Website Blocker</span>
          </div>

          <button
            type="button"
            onClick={() => setCompactMode((v) => !v)}
            aria-label={compactMode ? 'Expand Windows PC deck' : 'Switch to compact Blockit widget'}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DFDFDE] hover:bg-[#D4D4D2] text-[#4A433F] font-medium transition-colors cursor-pointer"
          >
            {compactMode ? (
              <>
                <Maximize2 className="w-3 h-3" />
                Windows Deck
              </>
            ) : (
              <>
                <Minimize2 className="w-3 h-3" />
                Compact Widget
              </>
            )}
          </button>
        </div>

        {/* Main Body: Exact Blockit Device UI on Left + Optional Windows Companion Deck on Right */}
        <div
          className={`flex-1 grid grid-cols-1 ${
            compactMode ? '' : 'lg:grid-cols-[424px_1fr]'
          }`}
        >
          {/* LEFT / PRIMARY COLUMN: 100% Exact Blockit UI */}
          <main className="relative w-full max-w-[424px] mx-auto px-4 pt-3 pb-5 flex flex-col justify-between gap-4">
            {/* Exact Top Header Bar matching Screenshots 1 & 2 */}
            <header className="flex items-center justify-between gap-2 h-[42px]">
              {/* Left Square+Count Pill */}
              <button
                type="button"
                onClick={() => setActiveTab('targets')}
                aria-label={`${activeTargets.length} blocked targets in ${activeBag.label}`}
                className="h-[38px] px-3.5 rounded-full bg-[#F7F7F6] hover:bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-2 transition-colors cursor-pointer shrink-0"
              >
                <span className="w-[10px] h-[10px] bg-[#A39E9A] inline-block rounded-[1px]" />
                <span
                  className="text-[14px] font-medium text-[#4A433F] tabular-nums"
                  data-testid="header-target-count"
                >
                  {activeTargets.length}
                </span>
              </button>

              {/* Center Pixel Wordmark */}
              <button
                type="button"
                onClick={() => setActiveTab('timer')}
                aria-label="blockit home"
                className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18] rounded-md p-1"
              >
                <BlockitWordmark className="h-[22px] w-auto" />
              </button>

              {/* Right Parachute + Avatar Pill */}
              <div className="h-[38px] pl-2.5 pr-1 rounded-full bg-[#F7F7F6] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('bags')}
                  aria-label={`${state.parachutes} emergency parachutes`}
                  className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <ParachuteBadgeIcon size={24} />
                  <span
                    className="text-[14px] font-medium text-[#4A433F] tabular-nums"
                    data-testid="header-parachute-count"
                  >
                    {state.parachutes}
                  </span>
                </button>

                <span className="w-px h-5 bg-[#D5D3D0]" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setActiveTab('enforcer')}
                  aria-label="Open Windows PC Enforcer and profile"
                  className="w-[30px] h-[30px] rounded-full bg-[#00939C] text-white text-[14px] font-medium flex items-center justify-center hover:brightness-95 transition-all cursor-pointer"
                >
                  H
                </button>
              </div>
            </header>

            {/* Notice Toast Bar (floating overlay so layout never jumps) */}
            {notice && (
              <div
                role="status"
                className="absolute top-[58px] inset-x-4 z-30 pointer-events-none flex justify-center"
              >
                <div className="rounded-full bg-[#4A433F] text-white text-[11.5px] font-medium px-4 py-1.5 shadow-lg">
                  {notice}
                </div>
              </div>
            )}

            {/* Active Screen Content */}
            <div className="flex-1 flex flex-col justify-center">
              {state.activeTab === 'timer' && (
                <TimerScreen
                  durationMinutes={state.durationMinutes}
                  customLocked={state.customLocked}
                  customMinutes={state.customMinutes}
                  session={state.session}
                  activeBag={activeBag}
                  activeTargets={activeTargets}
                  parachutes={state.parachutes}
                  onChangeDuration={handleChangeDuration}
                  onOpenCustomModal={() => setCustomModalOpen(true)}
                  onStartSession={handleStartSession}
                  onUseParachute={handleUseParachute}
                  onOpenTestShield={() => {
                    if (activeTargets[0]) handleTriggerBlockShield(activeTargets[0]);
                  }}
                />
              )}

              {state.activeTab === 'bags' && (
                <BagsScreen
                  bags={state.bags}
                  selectedBagId={state.selectedBagId}
                  targets={state.targets}
                  parachutes={state.parachutes}
                  sessionActive={state.session.active}
                  onSelectBag={handleSelectBag}
                  onClickSlot={(bagId, slotIndex) => {
                    const bag = state.bags.find((b) => b.id === bagId);
                    if (bag && slotIndex >= bag.unlockedCount) {
                      setState((prev) => ({
                        ...prev,
                        bags: unlockBagSlot(prev.bags, bagId, slotIndex),
                      }));
                    }
                    setSlotModal({ bagId, slotIndex });
                  }}
                  onAddParachutes={handleAddParachutes}
                />
              )}

              {state.activeTab === 'targets' && (
                <TargetsScreen
                  bags={state.bags}
                  selectedBagId={state.selectedBagId}
                  targets={state.targets}
                  sessionActive={state.session.active}
                  onSelectBag={handleSelectBag}
                  onToggleTargetInBag={handleToggleTargetInBag}
                  onAddCustomTarget={handleAddCustomTarget}
                  onTestBlockTarget={handleTriggerBlockShield}
                />
              )}

              {state.activeTab === 'enforcer' && (
                <WindowsEnforcerScreen
                  activeBag={activeBag}
                  activeTargets={activeTargets}
                  durationMinutes={state.durationMinutes}
                  sessionActive={state.session.active}
                  stats={state.stats}
                  onTriggerBlockShield={handleTriggerBlockShield}
                  compact
                />
              )}
            </div>

            {/* Exact Floating Bottom Navigation Pill matching Screenshots 1 & 2 */}
            <nav
              aria-label="Primary sections"
              className="mx-auto bg-[#F7F7F6] rounded-full px-2.5 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.06)] flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setActiveTab('timer')}
                aria-label="Timer"
                aria-current={state.activeTab === 'timer' ? 'page' : undefined}
                className={`h-[40px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  state.activeTab === 'timer'
                    ? 'w-[58px] bg-[#4A433F] text-white'
                    : 'w-[48px] text-[#5A534F] hover:text-[#4A433F]'
                }`}
              >
                <NavStopwatchIcon active={state.activeTab === 'timer'} />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bags')}
                aria-label="Bags"
                aria-current={state.activeTab === 'bags' ? 'page' : undefined}
                className={`h-[40px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  state.activeTab === 'bags'
                    ? 'w-[58px] bg-[#4A433F] text-white'
                    : 'w-[48px] text-[#5A534F] hover:text-[#4A433F]'
                }`}
              >
                <NavBagIcon active={state.activeTab === 'bags'} showDot />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('targets')}
                aria-label="Websites and Social Apps"
                aria-current={state.activeTab === 'targets' ? 'page' : undefined}
                className={`h-[40px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  state.activeTab === 'targets'
                    ? 'w-[58px] bg-[#4A433F] text-white'
                    : 'w-[48px] text-[#5A534F] hover:text-[#4A433F]'
                }`}
              >
                <NavGridIcon />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('enforcer')}
                aria-label="Stats and Windows Enforcer"
                aria-current={state.activeTab === 'enforcer' ? 'page' : undefined}
                className={`h-[40px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  state.activeTab === 'enforcer'
                    ? 'w-[58px] bg-[#4A433F] text-white'
                    : 'w-[48px] text-[#5A534F] hover:text-[#4A433F]'
                }`}
              >
                <NavStatsIcon />
              </button>
            </nav>
          </main>

          {/* RIGHT COLUMN (Desktop PC Mode): Windows Website & Social Media Blocker Deck */}
          {!compactMode && (
            <aside
              aria-label="Windows PC Website and Social Media Blocker"
              className="hidden lg:flex flex-col justify-between gap-3.5 border-l border-black/[0.08] bg-[#E3E3E1] p-5"
            >
              {/* Active Bag Windows Summary + Quick Add */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#F04E18]" />
                    <h2 className="text-[15px] font-semibold text-[#4A433F]">
                      {activeBag.label} · Windows Blocker
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-[#7C7672]">
                    {state.session.active ? 'Shield Locked' : 'Ready'}
                  </span>
                </div>

                {/* Quick Add Website or Windows .exe right from Desktop Deck */}
                <form
                  onSubmit={handleCompanionAdd}
                  className="rounded-[20px] bg-[#DFDFDE] border border-black/[0.06] p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCompanionKind('website');
                        setCompanionError('');
                      }}
                      className={`flex-1 h-[30px] rounded-full text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        companionKind === 'website'
                          ? 'bg-[#4A433F] text-white'
                          : 'bg-[#ECECEB] text-[#6D6763] hover:text-[#4A433F]'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" />
                      Block Website
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCompanionKind('windows_app');
                        setCompanionError('');
                      }}
                      className={`flex-1 h-[30px] rounded-full text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        companionKind === 'windows_app'
                          ? 'bg-[#4A433F] text-white'
                          : 'bg-[#ECECEB] text-[#6D6763] hover:text-[#4A433F]'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      Block Windows App (.exe)
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="desktop-quick-add" className="sr-only">
                      {companionKind === 'website'
                        ? 'Add website domain to block'
                        : 'Add Windows executable to block'}
                    </label>
                    <input
                      id="desktop-quick-add"
                      type="text"
                      value={companionInput}
                      disabled={state.session.active}
                      onChange={(e) => {
                        setCompanionInput(e.target.value);
                        if (companionError) setCompanionError('');
                      }}
                      placeholder={
                        companionKind === 'website'
                          ? 'Add site (e.g. youtube.com, reddit.com)'
                          : 'Add app (e.g. Discord.exe, WhatsApp.exe)'
                      }
                      className="flex-1 h-[38px] rounded-[12px] bg-white px-3 text-[12.5px] text-[#4A433F] placeholder:text-[#9A9591] border border-black/10 focus:outline-2 focus:outline-[#F04E18] disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={state.session.active}
                      aria-label="Add target to active bag"
                      className="h-[38px] px-3.5 rounded-[12px] bg-[#F04E18] hover:bg-[#D94312] text-white text-[12.5px] font-medium flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Block
                    </button>
                  </div>

                  {companionError && (
                    <p className="text-[11px] font-medium text-[#9B4426]" role="alert">
                      {companionError}
                    </p>
                  )}
                </form>

                {/* Active Bag Targets Strip */}
                <div className="flex flex-wrap gap-2">
                  {activeTargets.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => handleTriggerBlockShield(target)}
                      title={`Test block shield for ${target.name}`}
                      className="h-[38px] px-2.5 rounded-[12px] bg-white hover:bg-[#F7F7F6] shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-2 text-[12px] font-medium text-[#4A433F] transition-colors cursor-pointer"
                    >
                      <BrandAppTile brandKey={target.brandKey} name={target.name} size={24} />
                      <span>{target.name}</span>
                    </button>
                  ))}
                  {activeTargets.length === 0 && (
                    <span className="text-[12px] text-[#7C7672]">
                      No websites or apps selected in {activeBag.label}.
                    </span>
                  )}
                </div>
              </div>

              {/* Embedded Windows Enforcer & Stats Module */}
              <WindowsEnforcerScreen
                activeBag={activeBag}
                activeTargets={activeTargets}
                durationMinutes={state.durationMinutes}
                sessionActive={state.session.active}
                stats={state.stats}
                onTriggerBlockShield={handleTriggerBlockShield}
              />
            </aside>
          )}
        </div>
      </div>

      {/* Modals */}
      {slotModal && slotModalBag && (
        <SlotPickerModal
          bag={slotModalBag}
          slotIndex={slotModal.slotIndex}
          targets={state.targets}
          onClose={() => setSlotModal(null)}
          onAssign={(targetId) => handleAssignSlot(slotModal.bagId, slotModal.slotIndex, targetId)}
        />
      )}

      {customModalOpen && (
        <CustomDurationModal
          initialMinutes={state.customMinutes}
          onClose={() => setCustomModalOpen(false)}
          onApply={(minutes) => {
            setState((prev) => ({
              ...prev,
              customLocked: false,
              customMinutes: minutes,
              durationMinutes: minutes,
              session: prev.session.active
                ? prev.session
                : { ...prev.session, durationMinutes: minutes, remainingSeconds: minutes * 60 },
            }));
            setCustomModalOpen(false);
            setNotice(`Custom Windows timer unlocked (${Math.floor(minutes / 60)}h ${minutes % 60}m).`);
          }}
        />
      )}

      {shieldTarget && (
        <BlockShieldModal
          target={shieldTarget}
          remainingSeconds={state.session.remainingSeconds}
          parachutes={state.parachutes}
          onDismiss={() => setShieldTarget(null)}
          onUseParachute={handleUseParachute}
        />
      )}
    </div>
  );
}
