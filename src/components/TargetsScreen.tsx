import React, { useState } from 'react';
import { Check, Globe, Monitor, Plus, ShieldBan } from 'lucide-react';
import { BrandAppTile, PixelTimeDisplay } from './BlockitArtwork';
import type { BagConfig, BlockTarget } from '../types/blockit';
import { getBagTargets, normalizeDomain, normalizeExeName } from '../utils/blockerLogic';

interface TargetsScreenProps {
  bags: BagConfig[];
  selectedBagId: 1 | 2 | 3;
  targets: BlockTarget[];
  sessionActive: boolean;
  onSelectBag: (bagId: 1 | 2 | 3) => void;
  onToggleTargetInBag: (bagId: 1 | 2 | 3, targetId: string) => void;
  onAddCustomTarget: (name: string, domain: string, exeName: string) => void;
  onTestBlockTarget: (target: BlockTarget) => void;
}

export function TargetsScreen({
  bags,
  selectedBagId,
  targets,
  sessionActive,
  onSelectBag,
  onToggleTargetInBag,
  onAddCustomTarget,
  onTestBlockTarget,
}: TargetsScreenProps) {
  const [inputMode, setInputMode] = useState<'website' | 'windows_app'>('website');
  const [rawInput, setRawInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeBag = bags.find((b) => b.id === selectedBagId) ?? bags[0];
  const activeTargets = getBagTargets(activeBag, targets);
  const activeIds = new Set(activeTargets.map((t) => t.id));

  const countStr = String(activeTargets.length).padStart(2, '0');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (inputMode === 'website') {
      const domain = normalizeDomain(rawInput);
      if (!domain) {
        setErrorMsg('Enter a valid website domain (e.g. twitch.tv or reddit.com).');
        return;
      }
      const cleanName = domain.split('.')[0];
      const displayName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      onAddCustomTarget(displayName, domain, '');
      setRawInput('');
    } else {
      const exe = normalizeExeName(rawInput);
      if (!exe) {
        setErrorMsg('Enter a valid Windows app name (e.g. Discord.exe or WhatsApp.exe).');
        return;
      }
      const cleanName = exe.replace(/\.exe$/i, '');
      onAddCustomTarget(cleanName, '', exe);
      setRawInput('');
    }
  };

  return (
    <div className="flex flex-col gap-3.5" data-testid="targets-screen">
      {/* Top White LCD Summary */}
      <div className="bg-white rounded-[26px] h-[132px] px-6 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-[#7C7672]">
            {activeBag.label} · Active Blocklist
          </span>
          <span className="text-[18px] font-semibold text-[#4A433F]">
            Websites &amp; Social Apps
          </span>
          <span className="text-[12px] text-[#7C7672]">
            Windows hosts + .exe process rules
          </span>
        </div>
        <PixelTimeDisplay value={countStr} className="h-[54px] w-auto" />
      </div>

      {/* Bag Switcher Pills */}
      <div className="grid grid-cols-3 gap-2 bg-[#E2E2E1] p-1.5 rounded-full">
        {bags.map((bag) => {
          const isSelected = bag.id === selectedBagId;
          return (
            <button
              key={bag.id}
              type="button"
              onClick={() => onSelectBag(bag.id)}
              className={`h-[36px] rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#F04E18] text-white'
                  : 'text-[#6D6763] hover:text-[#4A433F]'
              }`}
            >
              {bag.label}
            </button>
          );
        })}
      </div>

      {/* Add Custom Website or Windows App Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-[20px] bg-[#DFDFDE] p-3 flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setInputMode('website');
              setErrorMsg('');
            }}
            className={`flex-1 h-[32px] rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              inputMode === 'website'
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
              setInputMode('windows_app');
              setErrorMsg('');
            }}
            className={`flex-1 h-[32px] rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              inputMode === 'windows_app'
                ? 'bg-[#4A433F] text-white'
                : 'bg-[#ECECEB] text-[#6D6763] hover:text-[#4A433F]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Block Windows App
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="custom-block-input" className="sr-only">
            {inputMode === 'website' ? 'Website domain to block' : 'Windows executable to block'}
          </label>
          <input
            id="custom-block-input"
            type="text"
            value={rawInput}
            disabled={sessionActive}
            onChange={(e) => {
              setRawInput(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={
              inputMode === 'website'
                ? 'e.g. youtube.com or x.com'
                : 'e.g. WhatsApp.exe or Discord.exe'
            }
            className="flex-1 h-[40px] rounded-[12px] bg-white px-3 text-[13px] text-[#4A433F] placeholder:text-[#9A9591] border border-black/10 focus:outline-2 focus:outline-[#F04E18] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sessionActive}
            aria-label="Add block rule"
            className="h-[40px] px-3.5 rounded-[12px] bg-[#F04E18] text-white text-[13px] font-medium flex items-center gap-1 hover:bg-[#D94312] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        {errorMsg && (
          <p className="text-[11px] font-medium text-[#9B4426] px-1" role="alert">
            {errorMsg}
          </p>
        )}
      </form>

      {/* Scrollable Target List */}
      <div className="flex flex-col gap-2 max-h-[212px] overflow-y-auto blockit-scroll pr-0.5">
        {targets.map((target) => {
          const isInBag = activeIds.has(target.id);
          const subtitle =
            target.exeNames.length > 0 && target.domains.length > 0
              ? `${target.domains[0]} · ${target.exeNames[0]}`
              : target.domains[0] || target.exeNames[0] || 'Custom rule';

          return (
            <div
              key={target.id}
              className={`rounded-[16px] px-3 py-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                isInBag ? 'bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]' : 'bg-[#DFDFDE]/80'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandAppTile brandKey={target.brandKey} name={target.name} size={34} />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#4A433F] truncate">
                    {target.name}
                  </div>
                  <div className="text-[11px] font-mono text-[#7C7672] truncate">{subtitle}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isInBag && (
                  <button
                    type="button"
                    onClick={() => onTestBlockTarget(target)}
                    aria-label={`Test blocking ${target.name}`}
                    title="Test Block Shield"
                    className="h-[32px] px-2.5 rounded-[10px] bg-[#ECECEB] text-[#4A433F] text-[11px] font-medium hover:bg-[#E0E0DE] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <ShieldBan className="w-3.5 h-3.5 text-[#F04E18]" />
                    Test
                  </button>
                )}

                <button
                  type="button"
                  disabled={sessionActive}
                  onClick={() => onToggleTargetInBag(activeBag.id, target.id)}
                  aria-label={
                    isInBag
                      ? `Remove ${target.name} from ${activeBag.label}`
                      : `Add ${target.name} to ${activeBag.label}`
                  }
                  className={`h-[32px] px-3 rounded-[10px] text-[12px] font-medium flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isInBag
                      ? 'bg-[#4A433F] text-white hover:bg-[#3A3431]'
                      : 'bg-[#ECECEB] text-[#5E5854] hover:bg-[#D5D4D2]'
                  }`}
                >
                  {isInBag ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#F04E18]" />
                      In Bag
                    </>
                  ) : (
                    'Block'
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
