import React from 'react';
import { Plus } from 'lucide-react';
import {
  BrandAppTile,
  CoralLockIcon,
  ParachuteBadgeIcon,
  PixelLuggageGraphic,
} from './BlockitArtwork';
import type { BagConfig, BlockTarget } from '../types/blockit';

interface BagsScreenProps {
  bags: BagConfig[];
  selectedBagId: 1 | 2 | 3;
  targets: BlockTarget[];
  parachutes: number;
  sessionActive: boolean;
  onSelectBag: (bagId: 1 | 2 | 3) => void;
  onClickSlot: (bagId: 1 | 2 | 3, slotIndex: number) => void;
  onAddParachutes: (amount: number) => void;
}

export function BagsScreen({
  bags,
  selectedBagId,
  targets,
  parachutes,
  sessionActive,
  onSelectBag,
  onClickSlot,
  onAddParachutes,
}: BagsScreenProps) {
  const activeBag = bags.find((b) => b.id === selectedBagId) ?? bags[0];
  const targetById = new Map(targets.map((t) => [t.id, t]));

  return (
    <div className="flex flex-col gap-3.5" data-testid="bags-screen">
      {/* Top White LCD Display Card with 3 Pixel Luggage Silhouettes */}
      <div className="bg-white rounded-[26px] h-[176px] flex items-center justify-center gap-6 px-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {bags.map((bag) => {
          const isSelected = bag.id === selectedBagId;
          return (
            <button
              key={bag.id}
              type="button"
              onClick={() => onSelectBag(bag.id)}
              aria-label={`Select ${bag.label}`}
              aria-pressed={isSelected}
              className="p-1.5 rounded-xl transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18]"
            >
              <PixelLuggageGraphic active={isSelected} className="w-[74px] h-[76px]" />
            </button>
          );
        })}
      </div>

      {/* Middle Bag Tabs + 3x2 App/Website Slots */}
      <div className="bg-[#E2E2E1] rounded-[22px] p-2.5 flex flex-col gap-2">
        {/* Row 1: Bag 1 / Bag 2 / Bag 3 pills */}
        <div className="grid grid-cols-3 gap-2">
          {bags.map((bag) => {
            const isSelected = bag.id === selectedBagId;
            return (
              <button
                key={bag.id}
                type="button"
                onClick={() => onSelectBag(bag.id)}
                className={`h-[44px] rounded-full text-[15px] font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18] ${
                  isSelected
                    ? 'bg-[#F04E18] text-white shadow-xs'
                    : 'bg-[#D8D8D7] text-[#7D7774] hover:bg-[#D0D0CE] hover:text-[#4A433F]'
                }`}
              >
                {bag.label}
              </button>
            );
          })}
        </div>

        {/* Rows 2 & 3: 3x2 App / Website Slots */}
        <div className="grid grid-cols-3 gap-2">
          {activeBag.slots.map((targetId, slotIdx) => {
            const isUnlocked = slotIdx < activeBag.unlockedCount;
            const target = targetId ? targetById.get(targetId) : undefined;

            return (
              <button
                key={slotIdx}
                type="button"
                disabled={sessionActive}
                onClick={() => onClickSlot(activeBag.id, slotIdx)}
                aria-label={
                  !isUnlocked
                    ? `Unlock ${activeBag.label} slot ${slotIdx + 1}`
                    : target
                    ? `Configure ${activeBag.label} slot ${slotIdx + 1}: ${target.name}`
                    : `Assign website or app to ${activeBag.label} slot ${slotIdx + 1}`
                }
                className="h-[68px] rounded-[16px] bg-[#ECECEB] hover:bg-[#E4E4E2] active:scale-[0.98] transition-all flex flex-col items-center justify-center relative cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#F04E18]"
              >
                {!isUnlocked ? (
                  <CoralLockIcon className="w-[20px] h-[20px]" />
                ) : target ? (
                  <BrandAppTile brandKey={target.brandKey} name={target.name} size={40} />
                ) : (
                  <Plus className="w-5 h-5 text-[#8E8A86]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom 3-Column Parachutes & Override Packs */}
      <div className="grid grid-cols-[1fr_1.1fr_1.12fr] gap-2.5 h-[184px]">
        {/* Left Outlined Parachute Counter Card */}
        <div className="relative rounded-[22px] border-[1.5px] border-[#8E8A86] bg-[#E9E9E8] flex flex-col items-center justify-center gap-2.5">
          <span
            className="absolute top-3.5 right-3.5 w-[7px] h-[7px] bg-[#F04E18]"
            aria-hidden="true"
          />
          <ParachuteBadgeIcon size={42} />
          <span
            className="text-[36px] leading-none font-medium text-[#4A433F] tabular-nums"
            data-testid="parachute-count"
          >
            {parachutes}
          </span>
        </div>

        {/* Middle Stacked +1 and +3 */}
        <div className="flex flex-col gap-2.5 h-full">
          <button
            type="button"
            onClick={() => onAddParachutes(1)}
            aria-label="Add 1 emergency parachute"
            className="flex-1 rounded-[18px] bg-[#DFDFDE] hover:bg-[#D6D6D4] active:scale-[0.98] transition-all flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18]"
          >
            <span className="text-[30px] leading-none font-medium text-[#4A433F] tabular-nums">
              +1
            </span>
            <span className="text-[11px] text-[#746E6A] mt-1">Parachute</span>
          </button>
          <button
            type="button"
            onClick={() => onAddParachutes(3)}
            aria-label="Add 3 emergency parachutes"
            className="flex-1 rounded-[18px] bg-[#DFDFDE] hover:bg-[#D6D6D4] active:scale-[0.98] transition-all flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18]"
          >
            <span className="text-[30px] leading-none font-medium text-[#4A433F] tabular-nums">
              +3
            </span>
            <span className="text-[11px] text-[#746E6A] mt-1">Parachutes</span>
          </button>
        </div>

        {/* Right Tall +10 */}
        <button
          type="button"
          onClick={() => onAddParachutes(10)}
          aria-label="Add 10 emergency parachutes"
          className="h-full rounded-[18px] bg-[#DFDFDE] hover:bg-[#D6D6D4] active:scale-[0.98] transition-all flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F04E18]"
        >
          <span className="text-[34px] leading-none font-medium text-[#4A433F] tabular-nums">
            +10
          </span>
          <span className="text-[11px] text-[#746E6A] mt-1.5">Parachutes</span>
        </button>
      </div>
    </div>
  );
}
