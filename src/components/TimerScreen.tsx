import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Play, ShieldAlert } from 'lucide-react';
import { CoralLockIcon, ParachuteBadgeIcon, PixelTimeDisplay } from './BlockitArtwork';
import type { BagConfig, BlockTarget, FocusSession } from '../types/blockit';
import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  clampDurationMinutes,
  formatCountdownLCD,
  formatMinutesToHHMM,
  minutesToSliderRatio,
  sliderRatioToMinutes,
} from '../utils/blockerLogic';

interface TimerScreenProps {
  durationMinutes: number;
  customLocked: boolean;
  customMinutes: number;
  session: FocusSession;
  activeBag: BagConfig;
  activeTargets: BlockTarget[];
  parachutes: number;
  onChangeDuration: (minutes: number) => void;
  onOpenCustomModal: () => void;
  onStartSession: () => void;
  onUseParachute: () => void;
  onOpenTestShield: () => void;
}

const TOTAL_TICKS = 24;

export function TimerScreen({
  durationMinutes,
  customLocked,
  customMinutes,
  session,
  activeBag,
  activeTargets,
  parachutes,
  onChangeDuration,
  onOpenCustomModal,
  onStartSession,
  onUseParachute,
  onOpenTestShield,
}: TimerScreenProps) {
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const slideContainerRef = useRef<HTMLDivElement>(null);

  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0); // 0..1
  const [isDraggingStart, setIsDraggingStart] = useState(false);

  const displayTime = session.active
    ? formatCountdownLCD(session.remainingSeconds).display
    : formatMinutesToHHMM(durationMinutes);

  const colonBlink = session.active && session.remainingSeconds % 2 === 1;

  // Vertical tick slider math
  const sliderRatio = session.active
    ? minutesToSliderRatio(Math.ceil(session.remainingSeconds / 60))
    : minutesToSliderRatio(durationMinutes);

  const activeTickIndex = Math.round((1 - sliderRatio) * (TOTAL_TICKS - 1));

  const updateSliderFromClientY = useCallback(
    (clientY: number) => {
      if (session.active || !sliderTrackRef.current) return;
      const rect = sliderTrackRef.current.getBoundingClientRect();
      const pad = 16;
      const usableHeight = Math.max(1, rect.height - pad * 2);
      const relY = clientY - (rect.top + pad);
      const ratioFromTop = Math.max(0, Math.min(1, relY / usableHeight));
      const ratioFromBottom = 1 - ratioFromTop;
      const nextMinutes = sliderRatioToMinutes(ratioFromBottom, 5);
      onChangeDuration(nextMinutes);
    },
    [session.active, onChangeDuration],
  );

  useEffect(() => {
    if (!isDraggingSlider) return;
    const handleMove = (e: PointerEvent) => updateSliderFromClientY(e.clientY);
    const handleUp = () => setIsDraggingSlider(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [isDraggingSlider, updateSliderFromClientY]);

  // Slide-to-start gesture logic
  const handleStartPointerDown = (e: React.PointerEvent) => {
    if (session.active) return;
    e.preventDefault();
    setIsDraggingStart(true);
  };

  useEffect(() => {
    if (!isDraggingStart) return;
    const handleMove = (e: PointerEvent) => {
      if (!slideContainerRef.current) return;
      const rect = slideContainerRef.current.getBoundingClientRect();
      const handleWidth = 82;
      const padding = 6;
      const maxTravel = Math.max(1, rect.width - handleWidth - padding * 2);
      const offset = e.clientX - rect.left - padding - handleWidth / 2;
      const progress = Math.max(0, Math.min(1, offset / maxTravel));
      setSlideProgress(progress);
    };

    const handleUp = () => {
      setIsDraggingStart(false);
      setSlideProgress((curr) => {
        if (curr >= 0.72) {
          onStartSession();
        }
        return 0;
      });
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [isDraggingStart, onStartSession]);

  const handleSliderKeyDown = (e: React.KeyboardEvent) => {
    if (session.active) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChangeDuration(clampDurationMinutes(durationMinutes + 15));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChangeDuration(clampDurationMinutes(durationMinutes - 15));
    }
  };

  const is15Active = !session.active && durationMinutes === 15;
  const is45Active = !session.active && durationMinutes === 45;
  const is3hActive = !session.active && durationMinutes === 180;
  const isCustomActive = !session.active && !customLocked && durationMinutes === customMinutes;

  return (
    <div className="flex flex-col gap-3.5" data-testid="timer-screen">
      {/* Top White LCD Display Card */}
      <div className="relative bg-white rounded-[26px] h-[176px] flex flex-col items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] px-6">
        <PixelTimeDisplay value={displayTime} dimColon={colonBlink} className="h-[74px] w-auto" />
        {session.active && (
          <div className="absolute bottom-3.5 inset-x-6 flex items-center justify-between text-[11px] font-medium text-[#7C7672]">
            <span className="flex items-center gap-1.5 text-[#F04E18]">
              <span className="w-2 h-2 bg-[#F04E18] inline-block" aria-hidden="true" />
              {activeBag.label} locked · {activeTargets.length} blocked
            </span>
            <span className="tabular-nums font-mono uppercase">
              {formatCountdownLCD(session.remainingSeconds).unitLabel}
            </span>
          </div>
        )}
      </div>

      {/* Middle Control Grid: 2x2 Presets on left, Vertical Slider + Rocker on right */}
      <div className="grid grid-cols-[1fr_102px] gap-3">
        {/* Left 2x2 Tactile Presets */}
        <div className="grid grid-cols-2 gap-3">
          {/* 15 Minutes */}
          <button
            type="button"
            disabled={session.active}
            onClick={() => onChangeDuration(15)}
            className={`h-[88px] rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
              is15Active
                ? 'bg-[#D2D1CF] ring-2 ring-[#4A433F]/30'
                : 'bg-[#DFDFDE] hover:bg-[#D7D7D5] active:scale-[0.98]'
            }`}
          >
            <span className="text-[31px] leading-none font-medium text-[#4A433F] tabular-nums">
              15
            </span>
            <span className="text-[12px] text-[#6E6763] mt-1.5">Minutes</span>
          </button>

          {/* 45 Minutes */}
          <button
            type="button"
            disabled={session.active}
            onClick={() => onChangeDuration(45)}
            className={`h-[88px] rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
              is45Active
                ? 'bg-[#D2D1CF] ring-2 ring-[#4A433F]/30'
                : 'bg-[#DFDFDE] hover:bg-[#D7D7D5] active:scale-[0.98]'
            }`}
          >
            <span className="text-[31px] leading-none font-medium text-[#4A433F] tabular-nums">
              45
            </span>
            <span className="text-[12px] text-[#6E6763] mt-1.5">Minutes</span>
          </button>

          {/* 3 Hours */}
          <button
            type="button"
            disabled={session.active}
            onClick={() => onChangeDuration(180)}
            className={`h-[178px] rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
              is3hActive
                ? 'bg-[#D2D1CF] ring-2 ring-[#4A433F]/30'
                : 'bg-[#DFDFDE] hover:bg-[#D7D7D5] active:scale-[0.98]'
            }`}
          >
            <span className="text-[34px] leading-none font-medium text-[#4A433F] tabular-nums">
              3
            </span>
            <span className="text-[12px] text-[#6E6763] mt-2">Hours</span>
          </button>

          {/* 12:00 Custom */}
          <button
            type="button"
            disabled={session.active}
            onClick={onOpenCustomModal}
            aria-label={
              customLocked
                ? `Custom duration ${formatMinutesToHHMM(customMinutes)}, locked, click to unlock and customize`
                : `Custom duration ${formatMinutesToHHMM(customMinutes)}`
            }
            className={`relative h-[178px] rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
              isCustomActive
                ? 'bg-[#D2D1CF] ring-2 ring-[#4A433F]/30'
                : 'bg-[#DFDFDE] hover:bg-[#D7D7D5] active:scale-[0.98]'
            }`}
          >
            {customLocked && (
              <span className="absolute top-3.5 left-3.5">
                <CoralLockIcon className="w-[15px] h-[15px]" />
              </span>
            )}
            <span
              className={`text-[28px] leading-none font-medium tabular-nums ${
                customLocked ? 'text-[#96918D]' : 'text-[#4A433F]'
              }`}
            >
              {formatMinutesToHHMM(customMinutes)}
            </span>
            <span className="text-[12px] text-[#7C7672] mt-2">Custom</span>
          </button>
        </div>

        {/* Right Column: Vertical Tick Slider + Up/Down Rocker */}
        <div className="flex flex-col gap-3">
          {/* Vertical Tick Slider */}
          <div
            ref={sliderTrackRef}
            role="slider"
            tabIndex={session.active ? -1 : 0}
            aria-label="Focus duration slider"
            aria-valuemin={MIN_DURATION_MINUTES}
            aria-valuemax={MAX_DURATION_MINUTES}
            aria-valuenow={durationMinutes}
            aria-valuetext={formatMinutesToHHMM(durationMinutes)}
            onKeyDown={handleSliderKeyDown}
            onPointerDown={(e) => {
              if (session.active) return;
              setIsDraggingSlider(true);
              updateSliderFromClientY(e.clientY);
            }}
            className={`h-[186px] rounded-[20px] border-[1.5px] border-[#8E8A86] bg-[#E9E9E8] px-4 py-3.5 flex flex-col justify-between select-none touch-none focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
              session.active ? 'opacity-70 cursor-not-allowed' : 'cursor-ns-resize'
            }`}
          >
            {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
              const isActiveTick = idx === activeTickIndex;
              return (
                <div
                  key={idx}
                  className={`w-full rounded-full transition-colors ${
                    isActiveTick
                      ? 'h-[5px] bg-[#F04E18] -my-[1.5px]'
                      : 'h-[1.5px] bg-[#CCCCCC]'
                  }`}
                />
              );
            })}
          </div>

          {/* Up / Down Stepper Rocker */}
          <div className="h-[80px] rounded-[20px] border-[1.5px] border-[#8E8A86] bg-[#E9E9E8] flex flex-col overflow-hidden">
            <button
              type="button"
              disabled={session.active || durationMinutes >= MAX_DURATION_MINUTES}
              onClick={() => onChangeDuration(clampDurationMinutes(durationMinutes + 15))}
              aria-label="Increase duration by 15 minutes"
              className="flex-1 flex items-center justify-center text-[#5A534F] hover:bg-black/[0.04] active:bg-black/[0.08] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronUp className="w-5 h-5 stroke-[2.4]" />
            </button>
            <div className="h-[1px] bg-[#8E8A86] w-full" />
            <button
              type="button"
              disabled={session.active || durationMinutes <= MIN_DURATION_MINUTES}
              onClick={() => onChangeDuration(clampDurationMinutes(durationMinutes - 15))}
              aria-label="Decrease duration by 15 minutes"
              className="flex-1 flex items-center justify-center text-[#5A534F] hover:bg-black/[0.04] active:bg-black/[0.08] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronDown className="w-5 h-5 stroke-[2.4]" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Slide to Start / Active Session Controls */}
      {!session.active ? (
        <div
          ref={slideContainerRef}
          className="relative h-[66px] rounded-[20px] bg-[#DFDFDE] p-1.5 flex items-center select-none overflow-hidden"
        >
          {/* Draggable / Clickable Dark Handle */}
          <button
            type="button"
            onPointerDown={handleStartPointerDown}
            onClick={(e) => {
              // Allow direct activation via keyboard Enter/Space or clean click if user didn't drag
              if (e.detail === 0) {
                onStartSession();
              }
            }}
            onDoubleClick={onStartSession}
            aria-label="Slide to start focus block session"
            style={{
              transform: `translateX(${slideProgress * 260}px)`,
              transition: isDraggingStart ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative z-10 w-[84px] h-[54px] rounded-[14px] bg-[#4A433F] text-white flex items-center justify-center shadow-xs cursor-grab active:cursor-grabbing hover:bg-[#3E3834] focus-visible:outline-2 focus-visible:outline-[#F04E18]"
          >
            <Play className="w-4 h-4 fill-white stroke-white ml-0.5" />
          </button>

          {/* Center-Right Prompt Text (also clickable as fast-start target for accessibility) */}
          <button
            type="button"
            onClick={onStartSession}
            className="flex-1 h-full flex items-center justify-center pr-6 text-[13px] tracking-[0.14em] font-medium text-[#5F5955] uppercase cursor-pointer hover:text-[#4A433F] transition-colors"
            style={{ opacity: Math.max(0.25, 1 - slideProgress * 1.1) }}
          >
            SLIDE TO START
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 h-[66px]">
          <button
            type="button"
            onClick={onOpenTestShield}
            className="h-full rounded-[20px] bg-[#4A433F] text-white px-4 flex items-center justify-center gap-2 text-[13px] font-medium hover:bg-[#3B3532] transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-[#F04E18]" />
            Test Block Shield
          </button>

          <button
            type="button"
            onClick={onUseParachute}
            className="h-full rounded-[20px] border-[1.5px] border-[#8E8A86] bg-[#E9E9E8] text-[#4A433F] px-3 flex items-center justify-center gap-2 text-[13px] font-medium hover:bg-[#DFDFDE] transition-colors cursor-pointer"
          >
            <ParachuteBadgeIcon size={22} />
            <span>{parachutes > 0 ? `Use Parachute (${parachutes})` : 'Need Parachute (0)'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
