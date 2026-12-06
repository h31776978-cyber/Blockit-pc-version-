import React, { useState } from 'react';
import { Check, Copy, Download, ShieldAlert, Terminal } from 'lucide-react';
import { PixelTimeDisplay } from './BlockitArtwork';
import type { BagConfig, BlockTarget, FocusStats } from '../types/blockit';
import {
  collectBlockedDomains,
  collectBlockedExecutables,
  generateBatchLauncher,
  generatePowerShellEnforcerScript,
  isQueryBlocked,
} from '../utils/blockerLogic';

interface WindowsEnforcerScreenProps {
  activeBag: BagConfig;
  activeTargets: BlockTarget[];
  durationMinutes: number;
  sessionActive: boolean;
  stats: FocusStats;
  onTriggerBlockShield: (target: BlockTarget) => void;
  compact?: boolean;
}

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function WindowsEnforcerScreen({
  activeBag,
  activeTargets,
  durationMinutes,
  sessionActive,
  stats,
  onTriggerBlockShield,
  compact = false,
}: WindowsEnforcerScreenProps) {
  const [testInput, setTestInput] = useState('');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [copiedPs1, setCopiedPs1] = useState(false);

  const domains = collectBlockedDomains(activeTargets);
  const executables = collectBlockedExecutables(activeTargets);
  const maxDaily = Math.max(60, ...stats.dailyMinutes);
  const totalFocusStr = `${String(Math.floor(stats.totalFocusMinutes / 60)).padStart(2, '0')}:${String(
    stats.totalFocusMinutes % 60,
  ).padStart(2, '0')}`;

  const psScript = generatePowerShellEnforcerScript(activeTargets, durationMinutes, activeBag.label);
  const batScript = generateBatchLauncher();

  const triggerDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(psScript);
      setCopiedPs1(true);
      setTimeout(() => setCopiedPs1(false), 2000);
    } catch {
      setCopiedPs1(false);
    }
  };

  const handleTestQuery = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = isQueryBlocked(testInput, activeTargets);
    if (matched) {
      if (sessionActive) {
        setTestResult(null);
        onTriggerBlockShield(matched);
      } else {
        setTestResult(
          `${matched.name} is in ${activeBag.label}. Slide to Start on Timer to enforce the block.`,
        );
      }
    } else {
      setTestResult(
        testInput.trim()
          ? `"${testInput.trim()}" is allowed (not in ${activeBag.label}).`
          : 'Enter a website (youtube.com) or Windows app (WhatsApp.exe) to test.',
      );
    }
  };

  return (
    <div
      className="flex flex-col gap-3"
      data-testid={compact ? 'enforcer-screen' : 'windows-companion-panel'}
    >
      {/* Top White LCD Stats Card */}
      <div className="bg-white rounded-[26px] p-4 flex flex-col gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#7C7672]">
              Windows Focus Logged
            </div>
            <div className="text-[13px] font-semibold text-[#4A433F] mt-0.5 tabular-nums">
              {stats.completedSessions} sessions · {stats.blockedAttempts} shields triggered
            </div>
          </div>
          <PixelTimeDisplay value={totalFocusStr} className="h-[38px] w-auto" />
        </div>

        {/* Minimalist 7-day Blockit Bar Chart */}
        <div className="grid grid-cols-7 gap-2 items-end h-[58px] pt-2 border-t border-black/[0.06]">
          {stats.dailyMinutes.map((mins, idx) => {
            const pct = Math.max(12, Math.round((mins / maxDaily) * 100));
            const isToday = idx === 6;
            return (
              <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className={`w-full max-w-[18px] rounded-[4px] transition-all ${
                    isToday ? 'bg-[#F04E18]' : 'bg-[#7D7774]'
                  }`}
                  style={{ height: `${pct}%` }}
                  title={`${WEEK_DAYS[idx]}: ${mins}m`}
                />
                <span className="text-[10px] font-medium text-[#7C7672]">{WEEK_DAYS[idx]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Windows Shield Tester */}
      <form
        onSubmit={handleTestQuery}
        className="rounded-[20px] bg-[#DFDFDE] p-3 flex flex-col gap-2"
      >
        <div className="flex items-center justify-between text-[12px] font-semibold text-[#4A433F]">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#F04E18]" />
            Test Windows Website / App Block
          </span>
          <span className="text-[11px] font-normal text-[#7C7672]">
            {activeBag.label} ({activeTargets.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={`test-query-${compact ? 'c' : 'd'}`} className="sr-only">
            Test website or Windows executable
          </label>
          <input
            id={`test-query-${compact ? 'c' : 'd'}`}
            type="text"
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            placeholder="Try youtube.com or WhatsApp.exe"
            className="flex-1 h-[38px] rounded-[12px] bg-white px-3 text-[12px] text-[#4A433F] placeholder:text-[#9A9591] border border-black/10 focus:outline-2 focus:outline-[#F04E18]"
          />
          <button
            type="submit"
            className="h-[38px] px-3.5 rounded-[12px] bg-[#4A433F] text-white text-[12px] font-medium hover:bg-[#3A3431] transition-colors cursor-pointer shrink-0"
          >
            Check
          </button>
        </div>

        {testResult && (
          <p className="text-[11px] text-[#5E5854] px-0.5 leading-snug">{testResult}</p>
        )}
      </form>

      {/* Windows PC Enforcer Export Card */}
      <div className="rounded-[20px] border-[1.5px] border-[#8E8A86] bg-[#E9E9E8] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#4A433F]" />
            <span className="text-[13px] font-semibold text-[#4A433F]">
              Windows PC Enforcer (Hosts + .exe)
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#7C7672] tabular-nums">
            {domains.length} hosts · {executables.length} apps
          </span>
        </div>

        <p className="text-[11.5px] text-[#635D59] leading-relaxed">
          Download the PowerShell &amp; Batch pair to block{' '}
          <span className="font-medium text-[#4A433F]">
            {activeTargets.map((t) => t.name).join(', ') || 'selected targets'}
          </span>{' '}
          system-wide via Windows <code className="text-[11px]">hosts</code> and auto-close social
          media <code className="text-[11px]">.exe</code> apps for {durationMinutes}m. Restores
          automatically when done.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => triggerDownload('blockit-enforcer.ps1', psScript)}
            className="h-[38px] rounded-[12px] bg-[#F04E18] text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-[#D94312] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .ps1
          </button>
          <button
            type="button"
            onClick={() => triggerDownload('start-blockit.bat', batScript)}
            className="h-[38px] rounded-[12px] bg-[#DFDFDE] text-[#4A433F] text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-[#D4D4D2] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Launcher .bat
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyCommand}
          className="h-[34px] rounded-[10px] bg-white/80 hover:bg-white text-[#4A433F] text-[11.5px] font-medium flex items-center justify-center gap-1.5 border border-black/10 transition-colors cursor-pointer"
        >
          {copiedPs1 ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#00939C]" />
              Copied PowerShell Enforcer Script
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy PowerShell Script
            </>
          )}
        </button>
      </div>
    </div>
  );
}
