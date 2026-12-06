import type { BagConfig, BlockTarget, FocusSession } from '../types/blockit';

export const MIN_DURATION_MINUTES = 5;
export const MAX_DURATION_MINUTES = 720; // 12:00 hours

export const DEFAULT_TARGETS: BlockTarget[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    kind: 'website',
    domains: ['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'],
    exeNames: [],
    brandKey: 'youtube',
    category: 'video',
    isBuiltIn: true,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    kind: 'both',
    domains: ['web.whatsapp.com', 'whatsapp.com'],
    exeNames: ['WhatsApp.exe'],
    brandKey: 'whatsapp',
    category: 'messaging',
    isBuiltIn: true,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    kind: 'both',
    domains: ['instagram.com', 'www.instagram.com'],
    exeNames: ['Instagram.exe'],
    brandKey: 'instagram',
    category: 'social',
    isBuiltIn: true,
  },
  {
    id: 'discord',
    name: 'Discord',
    kind: 'both',
    domains: ['discord.com', 'canary.discord.com', 'ptb.discord.com'],
    exeNames: ['Discord.exe', 'DiscordPTB.exe', 'DiscordCanary.exe'],
    brandKey: 'discord',
    category: 'messaging',
    isBuiltIn: true,
  },
  {
    id: 'x-twitter',
    name: 'X (Twitter)',
    kind: 'website',
    domains: ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com'],
    exeNames: [],
    brandKey: 'x',
    category: 'social',
    isBuiltIn: true,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    kind: 'both',
    domains: ['tiktok.com', 'www.tiktok.com'],
    exeNames: ['TikTok.exe'],
    brandKey: 'tiktok',
    category: 'social',
    isBuiltIn: true,
  },
  {
    id: 'reddit',
    name: 'Reddit',
    kind: 'website',
    domains: ['reddit.com', 'www.reddit.com', 'old.reddit.com'],
    exeNames: [],
    brandKey: 'reddit',
    category: 'social',
    isBuiltIn: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    kind: 'both',
    domains: ['facebook.com', 'www.facebook.com', 'messenger.com'],
    exeNames: ['Messenger.exe'],
    brandKey: 'facebook',
    category: 'social',
    isBuiltIn: true,
  },
  {
    id: 'twitch',
    name: 'Twitch',
    kind: 'website',
    domains: ['twitch.tv', 'www.twitch.tv'],
    exeNames: [],
    brandKey: 'twitch',
    category: 'video',
    isBuiltIn: true,
  },
  {
    id: 'steam',
    name: 'Steam',
    kind: 'windows_app',
    domains: ['store.steampowered.com'],
    exeNames: ['steam.exe', 'steamwebhelper.exe'],
    brandKey: 'steam',
    category: 'gaming',
    isBuiltIn: true,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    kind: 'both',
    domains: ['web.telegram.org'],
    exeNames: ['Telegram.exe'],
    brandKey: 'telegram',
    category: 'messaging',
    isBuiltIn: true,
  },
  {
    id: 'netflix',
    name: 'Netflix',
    kind: 'website',
    domains: ['netflix.com', 'www.netflix.com'],
    exeNames: ['Netflix.exe'],
    brandKey: 'netflix',
    category: 'video',
    isBuiltIn: true,
  },
];

export const DEFAULT_BAGS: BagConfig[] = [
  {
    id: 1,
    label: 'Bag 1',
    slots: ['youtube', 'whatsapp', 'instagram', null, null, null],
    unlockedCount: 3,
  },
  {
    id: 2,
    label: 'Bag 2',
    slots: ['discord', 'x-twitter', 'tiktok', null, null, null],
    unlockedCount: 3,
  },
  {
    id: 3,
    label: 'Bag 3',
    slots: ['reddit', 'facebook', 'steam', null, null, null],
    unlockedCount: 3,
  },
];

export function clampDurationMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return MIN_DURATION_MINUTES;
  return Math.max(MIN_DURATION_MINUTES, Math.min(MAX_DURATION_MINUTES, Math.round(minutes)));
}

/**
 * Formats total minutes as HH:MM (matching Blockit LCD display, e.g. 76 -> "01:16").
 */
export function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Formats remaining seconds for active countdown.
 * Shows MM:SS when under 60 minutes, or HH:MM when >= 60 minutes.
 */
export function formatCountdownLCD(remainingSeconds: number): {
  display: string;
  unitLabel: 'HH:MM' | 'MM:SS';
} {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  if (safe >= 3600) {
    const hours = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    return {
      display: `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
      unitLabel: 'HH:MM',
    };
  }
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return {
    display: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    unitLabel: 'MM:SS',
  };
}

/**
 * Converts duration minutes (5..720) to normalized slider ratio (0 at bottom .. 1 at top)
 * using a gentle power curve so 15m–3h focus blocks have generous tick spacing.
 */
export function minutesToSliderRatio(minutes: number): number {
  const clamped = clampDurationMinutes(minutes);
  const linear = (clamped - MIN_DURATION_MINUTES) / (MAX_DURATION_MINUTES - MIN_DURATION_MINUTES);
  return Math.pow(linear, 0.48);
}

/**
 * Converts normalized slider ratio (0 bottom .. 1 top) to snapped duration minutes.
 */
export function sliderRatioToMinutes(ratio: number, step = 1): number {
  const safeRatio = Math.max(0, Math.min(1, ratio));
  const linear = Math.pow(safeRatio, 1 / 0.48);
  const raw = MIN_DURATION_MINUTES + linear * (MAX_DURATION_MINUTES - MIN_DURATION_MINUTES);
  const snapped = Math.round(raw / step) * step;
  return clampDurationMinutes(snapped);
}

/**
 * Normalizes a website domain input (strips protocol, paths, ports, spaces, lowercases).
 */
export function normalizeDomain(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';
  const withoutProtocol = trimmed.replace(/^https?:\/\//, '').replace(/^www\./, '');
  const hostOnly = withoutProtocol.split('/')[0]?.split('?')[0]?.split('#')[0]?.split(':')[0] ?? '';
  // Allow valid domain characters only
  const cleaned = hostOnly.replace(/[^a-z0-9.-]/g, '');
  if (!cleaned || !cleaned.includes('.') || cleaned.startsWith('.') || cleaned.endsWith('.')) {
    return '';
  }
  return cleaned;
}

/**
 * Normalizes a Windows executable name (e.g. "discord" -> "discord.exe", keeps valid .exe names).
 */
export function normalizeExeName(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  // Strip any path separators, keep filename only
  const base = trimmed.split(/[\\/]/).pop() ?? '';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '');
  if (!cleaned) return '';
  return cleaned.toLowerCase().endsWith('.exe') ? cleaned : `${cleaned}.exe`;
}

export function getActiveBag(bags: BagConfig[], selectedBagId: 1 | 2 | 3): BagConfig {
  return bags.find((b) => b.id === selectedBagId) ?? bags[0];
}

export function getBagTargets(bag: BagConfig, targets: BlockTarget[]): BlockTarget[] {
  const byId = new Map(targets.map((t) => [t.id, t]));
  const result: BlockTarget[] = [];
  const seen = new Set<string>();
  bag.slots.forEach((id, idx) => {
    if (idx < bag.unlockedCount && id && !seen.has(id)) {
      const target = byId.get(id);
      if (target) {
        seen.add(id);
        result.push(target);
      }
    }
  });
  return result;
}

export function assignTargetToBagSlot(
  bags: BagConfig[],
  bagId: 1 | 2 | 3,
  slotIndex: number,
  targetId: string | null,
): BagConfig[] {
  return bags.map((bag) => {
    if (bag.id !== bagId) return bag;
    if (slotIndex < 0 || slotIndex >= bag.slots.length) return bag;
    const nextSlots = [...bag.slots];
    nextSlots[slotIndex] = targetId;
    const nextUnlocked = Math.max(bag.unlockedCount, slotIndex + 1);
    return {
      ...bag,
      slots: nextSlots,
      unlockedCount: Math.min(6, nextUnlocked),
    };
  });
}

export function unlockBagSlot(bags: BagConfig[], bagId: 1 | 2 | 3, slotIndex: number): BagConfig[] {
  return bags.map((bag) => {
    if (bag.id !== bagId) return bag;
    const nextUnlocked = Math.max(bag.unlockedCount, Math.min(6, slotIndex + 1));
    return { ...bag, unlockedCount: nextUnlocked };
  });
}

export function toggleTargetInBag(bags: BagConfig[], bagId: 1 | 2 | 3, targetId: string): BagConfig[] {
  return bags.map((bag) => {
    if (bag.id !== bagId) return bag;
    const existingIdx = bag.slots.findIndex((s, i) => i < bag.unlockedCount && s === targetId);
    const nextSlots = [...bag.slots];
    if (existingIdx !== -1) {
      nextSlots[existingIdx] = null;
      return { ...bag, slots: nextSlots };
    }
    // Find first empty unlocked slot, or unlock the next locked slot
    const emptyUnlocked = nextSlots.findIndex((s, i) => i < bag.unlockedCount && s === null);
    if (emptyUnlocked !== -1) {
      nextSlots[emptyUnlocked] = targetId;
      return { ...bag, slots: nextSlots };
    }
    if (bag.unlockedCount < 6) {
      nextSlots[bag.unlockedCount] = targetId;
      return {
        ...bag,
        slots: nextSlots,
        unlockedCount: bag.unlockedCount + 1,
      };
    }
    return bag;
  });
}

export function isQueryBlocked(query: string, activeTargets: BlockTarget[]): BlockTarget | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const domainCandidate = normalizeDomain(q) || q.replace(/^www\./, '');
  const exeCandidate = normalizeExeName(q).toLowerCase();

  for (const target of activeTargets) {
    if (target.name.toLowerCase() === q) return target;
    for (const d of target.domains) {
      const cleanD = d.toLowerCase().replace(/^www\./, '');
      if (domainCandidate === cleanD || domainCandidate.endsWith(`.${cleanD}`)) {
        return target;
      }
    }
    for (const exe of target.exeNames) {
      if (exe.toLowerCase() === q || exe.toLowerCase() === exeCandidate) {
        return target;
      }
    }
  }
  return null;
}

export function collectBlockedDomains(activeTargets: BlockTarget[]): string[] {
  const set = new Set<string>();
  for (const t of activeTargets) {
    for (const d of t.domains) {
      const clean = normalizeDomain(d);
      if (clean) {
        set.add(clean);
        set.add(`www.${clean}`);
      }
    }
  }
  return Array.from(set).sort();
}

export function collectBlockedExecutables(activeTargets: BlockTarget[]): string[] {
  const set = new Set<string>();
  for (const t of activeTargets) {
    for (const exe of t.exeNames) {
      const clean = normalizeExeName(exe);
      if (clean) set.add(clean);
    }
  }
  return Array.from(set).sort();
}

/**
 * Generates Windows hosts-file redirect lines for blocked domains.
 */
export function generateWindowsHostsEntries(activeTargets: BlockTarget[]): string[] {
  const domains = collectBlockedDomains(activeTargets);
  return domains.map((domain) => `127.0.0.1 ${domain}`);
}

/**
 * Generates a self-cleaning Windows PowerShell (.ps1) enforcer script that:
 * 1. Backs up C:\Windows\System32\drivers\etc\hosts
 * 2. Appends blockit managed entries for the selected websites & flushes DNS
 * 3. Polls and closes blocked Windows social media / desktop .exe apps while timer runs
 * 4. Restores the original hosts file automatically when the timer ends or on exit
 */
export function generatePowerShellEnforcerScript(
  activeTargets: BlockTarget[],
  durationMinutes: number,
  bagLabel: string,
): string {
  const domains = collectBlockedDomains(activeTargets);
  const executables = collectBlockedExecutables(activeTargets);
  const safeBag = bagLabel.replace(/[^a-zA-Z0-9 _-]/g, '');
  const safeMinutes = clampDurationMinutes(durationMinutes);

  const hostsLines = domains.map((d) => `"127.0.0.1 ${d}"`).join(', ');
  const procNames = executables
    .map((exe) => `"${exe.replace(/\.exe$/i, '')}"`)
    .join(', ');

  return `#Requires -RunAsAdministrator
<#
  blockit for Windows PC — Focus Session Enforcer
  Profile: ${safeBag} | Duration: ${safeMinutes} minutes
  Targets: ${activeTargets.map((t) => t.name).join(', ') || 'None'}
#>

$ErrorActionPreference = "SilentlyContinue"
$HostsPath = "$env:SystemRoot\\System32\\drivers\\etc\\hosts"
$BackupPath = "$env:TEMP\\blockit_hosts_backup.txt"
$StartMarker = "# >>> blockit-windows-start"
$EndMarker   = "# <<< blockit-windows-end"

$BlockedDomains = @(${hostsLines})
$BlockedProcesses = @(${procNames})
$DurationSeconds = ${safeMinutes * 60}

function Restore-HostsFile {
  if (Test-Path $BackupPath) {
    Copy-Item -Path $BackupPath -Destination $HostsPath -Force
    Remove-Item -Path $BackupPath -Force
    ipconfig /flushdns | Out-Null
  }
}

try {
  Write-Host "blockit — Locking ${safeBag} for ${safeMinutes} minutes..." -ForegroundColor Yellow

  # 1. Backup original Windows hosts file
  Copy-Item -Path $HostsPath -Destination $BackupPath -Force

  # 2. Apply website blocks to Windows hosts file
  if ($BlockedDomains.Count -gt 0) {
    $existing = Get-Content -Path $HostsPath -Raw
    $blockSection = @("", $StartMarker)
    foreach ($entry in $BlockedDomains) {
      $blockSection += $entry
    }
    $blockSection += $EndMarker
    Add-Content -Path $HostsPath -Value ($blockSection -join "\`r\`n")
    ipconfig /flushdns | Out-Null
    Write-Host "Blocked $($BlockedDomains.Count) domain entries via Windows hosts + DNS flush." -ForegroundColor Green
  }

  # 3. Monitor and close blocked Windows apps until timer expires
  $endTime = (Get-Date).AddSeconds($DurationSeconds)
  while ((Get-Date) -lt $endTime) {
    foreach ($proc in $BlockedProcesses) {
      Get-Process -Name $proc -ErrorAction SilentlyContinue | Stop-Process -Force
    }
    $remaining = [Math]::Max(0, [int]($endTime - (Get-Date)).TotalSeconds)
    $mins = [int][Math]::Floor($remaining / 60)
    $secs = $remaining % 60
    Write-Progress -Activity "blockit Focus Active (${safeBag})" -Status ("Time left: {0:D2}:{1:D2}" -f $mins, $secs) -PercentComplete (100 - (($remaining / $DurationSeconds) * 100))
    Start-Sleep -Seconds 2
  }
}
finally {
  Write-Host "blockit — Restoring Windows hosts file..." -ForegroundColor Cyan
  Restore-HostsFile
  Write-Host "Session complete. Windows access restored." -ForegroundColor Green
}
`;
}

export function generateBatchLauncher(): string {
  return `@echo off
:: blockit for Windows PC — Elevated Launcher
:: Place this file in the same folder as blockit-enforcer.ps1 and double-click.
net session >nul 2>&1
if %errorLevel% neq 0 (
  echo Requesting Administrator privileges to update Windows hosts blocker...
  powershell -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0blockit-enforcer.ps1"
pause
`;
}

export function getInitialSession(): FocusSession {
  return {
    active: false,
    bagId: 1,
    durationMinutes: 76,
    remainingSeconds: 76 * 60,
    startedAt: null,
    endsAt: null,
  };
}
