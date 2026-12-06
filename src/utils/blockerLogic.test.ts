import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BAGS,
  DEFAULT_TARGETS,
  assignTargetToBagSlot,
  clampDurationMinutes,
  collectBlockedDomains,
  collectBlockedExecutables,
  formatCountdownLCD,
  formatMinutesToHHMM,
  generatePowerShellEnforcerScript,
  generateWindowsHostsEntries,
  getBagTargets,
  isQueryBlocked,
  minutesToSliderRatio,
  normalizeDomain,
  normalizeExeName,
  sliderRatioToMinutes,
  toggleTargetInBag,
  unlockBagSlot,
} from './blockerLogic';

test('formats initial 76 minutes as 01:16 matching Blockit LCD display', () => {
  assert.equal(formatMinutesToHHMM(76), '01:16');
  assert.equal(formatMinutesToHHMM(15), '00:15');
  assert.equal(formatMinutesToHHMM(180), '03:00');
  assert.equal(formatMinutesToHHMM(720), '12:00');
});

test('formats live countdown in MM:SS below 1h and HH:MM at or above 1h', () => {
  assert.deepEqual(formatCountdownLCD(76 * 60), { display: '01:16', unitLabel: 'HH:MM' });
  assert.deepEqual(formatCountdownLCD(45 * 60 - 1), { display: '44:59', unitLabel: 'MM:SS' });
  assert.deepEqual(formatCountdownLCD(0), { display: '00:00', unitLabel: 'MM:SS' });
});

test('clamps duration and maps slider ratio bidirectionally', () => {
  assert.equal(clampDurationMinutes(1), 5);
  assert.equal(clampDurationMinutes(9999), 720);
  assert.equal(minutesToSliderRatio(5), 0);
  assert.equal(minutesToSliderRatio(720), 1);
  assert.equal(sliderRatioToMinutes(0), 5);
  assert.equal(sliderRatioToMinutes(1), 720);
});

test('normalizes Windows website domains and executable names safely', () => {
  assert.equal(normalizeDomain('https://www.YouTube.com/watch?v=123'), 'youtube.com');
  assert.equal(normalizeDomain('reddit.com'), 'reddit.com');
  assert.equal(normalizeDomain('not-a-domain'), '');
  assert.equal(normalizeExeName('C:\\Program Files\\Discord\\Discord.exe'), 'Discord.exe');
  assert.equal(normalizeExeName('whatsapp'), 'whatsapp.exe');
  assert.equal(normalizeExeName('   '), '');
});

test('resolves active targets in Bag 1 and supports unlocking and assigning slots', () => {
  const bag1Targets = getBagTargets(DEFAULT_BAGS[0], DEFAULT_TARGETS);
  assert.deepEqual(
    bag1Targets.map((t) => t.id),
    ['youtube', 'whatsapp', 'instagram'],
  );

  // Unlock slot 4 (index 3) and assign reddit
  const unlocked = unlockBagSlot(DEFAULT_BAGS, 1, 3);
  assert.equal(unlocked[0].unlockedCount, 4);
  const assigned = assignTargetToBagSlot(unlocked, 1, 3, 'reddit');
  assert.deepEqual(
    getBagTargets(assigned[0], DEFAULT_TARGETS).map((t) => t.id),
    ['youtube', 'whatsapp', 'instagram', 'reddit'],
  );

  // Toggle removes existing target
  const toggledOff = toggleTargetInBag(assigned, 1, 'youtube');
  assert.deepEqual(
    getBagTargets(toggledOff[0], DEFAULT_TARGETS).map((t) => t.id),
    ['whatsapp', 'instagram', 'reddit'],
  );
});

test('matches blocked websites and Windows executables accurately', () => {
  const bag1Targets = getBagTargets(DEFAULT_BAGS[0], DEFAULT_TARGETS);
  assert.equal(isQueryBlocked('https://www.youtube.com/shorts', bag1Targets)?.id, 'youtube');
  assert.equal(isQueryBlocked('web.whatsapp.com', bag1Targets)?.id, 'whatsapp');
  assert.equal(isQueryBlocked('WhatsApp.exe', bag1Targets)?.id, 'whatsapp');
  assert.equal(isQueryBlocked('wikipedia.org', bag1Targets), null);
});

test('generates valid Windows hosts entries and PowerShell enforcer script', () => {
  const bag1Targets = getBagTargets(DEFAULT_BAGS[0], DEFAULT_TARGETS);
  const domains = collectBlockedDomains(bag1Targets);
  assert.ok(domains.includes('youtube.com'));
  assert.ok(domains.includes('www.instagram.com'));

  const exes = collectBlockedExecutables(bag1Targets);
  assert.deepEqual(exes, ['Instagram.exe', 'WhatsApp.exe']);

  const hostsEntries = generateWindowsHostsEntries(bag1Targets);
  assert.ok(hostsEntries.includes('127.0.0.1 youtube.com'));

  const ps1 = generatePowerShellEnforcerScript(bag1Targets, 76, 'Bag 1');
  assert.ok(ps1.includes('#Requires -RunAsAdministrator'));
  assert.ok(ps1.includes('ipconfig /flushdns'));
  assert.ok(ps1.includes('"WhatsApp"'));
  assert.ok(ps1.includes('Restore-HostsFile'));
});
