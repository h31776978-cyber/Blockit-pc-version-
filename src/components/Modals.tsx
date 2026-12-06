import React, { useState } from 'react';
import { Check, ShieldBan, Trash2, X } from 'lucide-react';
import { BrandAppTile, ParachuteBadgeIcon, PixelTimeDisplay } from './BlockitArtwork';
import type { BagConfig, BlockTarget } from '../types/blockit';
import { clampDurationMinutes, formatCountdownLCD } from '../utils/blockerLogic';

interface SlotPickerModalProps {
  bag: BagConfig;
  slotIndex: number;
  targets: BlockTarget[];
  onClose: () => void;
  onAssign: (targetId: string | null) => void;
}

export function SlotPickerModal({
  bag,
  slotIndex,
  targets,
  onClose,
  onAssign,
}: SlotPickerModalProps) {
  const currentId = bag.slots[slotIndex];
  const wasLocked = slotIndex >= bag.unlockedCount;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-modal-title"
    >
      <div className="w-full max-w-[390px] rounded-[24px] bg-[#E9E9E8] border border-black/15 p-5 shadow-2xl flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="slot-modal-title" className="text-[16px] font-semibold text-[#4A433F]">
              {wasLocked ? `Unlock ${bag.label} · Slot ${slotIndex + 1}` : `${bag.label} · Slot ${slotIndex + 1}`}
            </h2>
            <p className="text-[12px] text-[#7C7672]">
              Pick a website or Windows social app to block
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slot picker"
            className="w-9 h-9 rounded-full bg-[#DFDFDE] hover:bg-[#D2D2D0] flex items-center justify-center text-[#4A433F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto blockit-scroll pr-0.5">
          {targets.map((t) => {
            const isSelected = t.id === currentId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onAssign(t.id)}
                className={`rounded-[16px] p-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#4A433F] text-white'
                    : 'bg-white hover:bg-[#F5F5F4] text-[#4A433F]'
                }`}
              >
                <BrandAppTile brandKey={t.brandKey} name={t.name} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold truncate">{t.name}</div>
                  <div
                    className={`text-[10.5px] font-mono truncate ${
                      isSelected ? 'text-white/75' : 'text-[#7C7672]'
                    }`}
                  >
                    {t.domains[0] || t.exeNames[0]}
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#F04E18] shrink-0" />}
              </button>
            );
          })}
        </div>

        {currentId && (
          <button
            type="button"
            onClick={() => onAssign(null)}
            className="h-[40px] rounded-[14px] bg-[#DFDFDE] hover:bg-[#D4D4D2] text-[#9B4426] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear This Slot
          </button>
        )}
      </div>
    </div>
  );
}

interface CustomDurationModalProps {
  initialMinutes: number;
  onClose: () => void;
  onApply: (minutes: number) => void;
}

export function CustomDurationModal({
  initialMinutes,
  onClose,
  onApply,
}: CustomDurationModalProps) {
  const [hours, setHours] = useState(Math.floor(initialMinutes / 60));
  const [mins, setMins] = useState(initialMinutes % 60);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const total = clampDurationMinutes(hours * 60 + mins);
    onApply(total);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-duration-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[340px] rounded-[24px] bg-[#E9E9E8] border border-black/15 p-5 shadow-2xl flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="custom-duration-title" className="text-[16px] font-semibold text-[#4A433F]">
              Custom Focus Duration
            </h2>
            <p className="text-[12px] text-[#7C7672]">Unlock custom Windows lock timer (up to 12:00)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom duration dialog"
            className="w-9 h-9 rounded-full bg-[#DFDFDE] hover:bg-[#D2D2D0] flex items-center justify-center text-[#4A433F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[16px] bg-white p-3 flex flex-col gap-1">
            <label htmlFor="custom-hours" className="text-[11px] font-medium text-[#7C7672]">
              Hours (0–12)
            </label>
            <input
              id="custom-hours"
              type="number"
              min={0}
              max={12}
              value={hours}
              onChange={(e) => setHours(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
              className="text-[28px] font-semibold text-[#4A433F] bg-transparent focus:outline-none tabular-nums"
            />
          </div>
          <div className="rounded-[16px] bg-white p-3 flex flex-col gap-1">
            <label htmlFor="custom-minutes" className="text-[11px] font-medium text-[#7C7672]">
              Minutes (0–59)
            </label>
            <input
              id="custom-minutes"
              type="number"
              min={0}
              max={59}
              value={mins}
              onChange={(e) => setMins(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
              className="text-[28px] font-semibold text-[#4A433F] bg-transparent focus:outline-none tabular-nums"
            />
          </div>
        </div>

        <button
          type="submit"
          className="h-[46px] rounded-[16px] bg-[#F04E18] hover:bg-[#D94312] text-white font-medium text-[14px] transition-colors cursor-pointer"
        >
          Unlock &amp; Apply Timer
        </button>
      </form>
    </div>
  );
}

interface BlockShieldModalProps {
  target: BlockTarget;
  remainingSeconds: number;
  parachutes: number;
  onDismiss: () => void;
  onUseParachute: () => void;
}

export function BlockShieldModal({
  target,
  remainingSeconds,
  parachutes,
  onDismiss,
  onUseParachute,
}: BlockShieldModalProps) {
  const { display } = formatCountdownLCD(remainingSeconds);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#E9E9E8]/95 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shield-title"
      data-testid="block-shield-overlay"
    >
      <div className="w-full max-w-[380px] rounded-[28px] bg-white border border-black/10 p-6 shadow-2xl flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#F04E18]">
          <ShieldBan className="w-4 h-4" />
          Blocked by blockit Windows
        </div>

        <BrandAppTile brandKey={target.brandKey} name={target.name} size={56} />

        <div>
          <h2 id="shield-title" className="text-[20px] font-semibold text-[#4A433F]">
            {target.name} is locked
          </h2>
          <p className="text-[13px] text-[#7C7672] mt-1 font-mono">
            {target.domains[0] || target.exeNames[0]}
          </p>
        </div>

        <div className="w-full rounded-[20px] bg-[#F4F4F3] py-4 flex flex-col items-center gap-1">
          <PixelTimeDisplay value={display} className="h-[46px] w-auto" />
          <span className="text-[11px] text-[#7C7672] mt-1">Remaining in focus session</span>
        </div>

        <div className="w-full flex flex-col gap-2 mt-1">
          <button
            type="button"
            onClick={onDismiss}
            className="h-[46px] rounded-[16px] bg-[#4A433F] hover:bg-[#3A3431] text-white font-medium text-[14px] transition-colors cursor-pointer"
          >
            Back to Focus
          </button>

          {parachutes > 0 && (
            <button
              type="button"
              onClick={onUseParachute}
              className="h-[42px] rounded-[14px] border-[1.5px] border-[#8E8A86] text-[#4A433F] font-medium text-[13px] flex items-center justify-center gap-2 hover:bg-[#ECECEB] transition-colors cursor-pointer"
            >
              <ParachuteBadgeIcon size={20} />
              Use 1 Parachute to End Session ({parachutes} left)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
