// Sleep Switch · native bridge (v2, 2026-12-11)
// One place for everything that differs between the web app and the store apps.
// Web: uses browser features where they exist (vibration on Android, calendar file for reminders).
// Store apps (Capacitor): the same calls go to the native plugins
//   @capacitor/haptics, @capacitor/local-notifications, @capacitor-community/in-app-review (or similar), @capacitor/share.
// Background audio with the screen locked needs the native build (iOS stops web audio when the screen locks).
(function () {
  const Cap = window.Capacitor;
  const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const plug = name => (native && Cap.Plugins && Cap.Plugins[name]) || null;

  const canVibrate = native || ('vibrate' in navigator && !/iphone|ipad|ipod/i.test(navigator.userAgent));

  function haptic(kind) {
    try {
      const H = plug('Haptics');
      if (H) { H.impact({ style: kind === 'in' ? 'MEDIUM' : 'LIGHT' }); return; }
      if (canVibrate) navigator.vibrate(kind === 'in' ? 40 : kind === 'out' ? [20, 60, 20] : 15);
    } catch (e) {}
  }

  // reminder: native = a local notification every evening; web = a calendar file with a daily alarm
  async function setReminder(hhmm) {
    const LN = plug('LocalNotifications');
    if (LN) {
      try {
        await LN.requestPermissions();
        await LN.cancel({ notifications: [{ id: 1 }] });
        if (!hhmm) return 'off';
        const [h, m] = hhmm.split(':').map(Number);
        await LN.schedule({ notifications: [{ id: 1, title: 'Sleep Switch', body: 'Time to wind down. One breath at a time 🌙', schedule: { on: { hour: h, minute: m }, allowWhileIdle: true } }] });
        return 'scheduled';
      } catch (e) { return 'failed'; }
    }
    return 'web';
  }
  function calendarFile(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date(); d.setHours(h, m, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1);
    const p = n => String(n).padStart(2, '0');
    const loc = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//byleo.org//Sleep Switch//EN', 'BEGIN:VEVENT',
      'UID:sleep-switch-reminder@byleo.org', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
      'DTSTART:' + loc, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Sleep Switch 🌙', 'DESCRIPTION:Time to wind down. Open Sleep Switch and breathe.',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Sleep Switch', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'sleep-switch-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  // store rating: only the store apps can ask; on the web it does nothing
  async function askReview() {
    const R = plug('InAppReview') || plug('RateApp');
    try { if (R) { await (R.requestReview ? R.requestReview() : R.requestRating()); return true; } } catch (e) {}
    return false;
  }

  async function shareImage(blob, text) {
    const file = new File([blob], 'sleep-switch.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sleep-switch.png';
    document.body.appendChild(a); a.click(); a.remove(); return 'saved';
  }

  window.Native = { native, canVibrate, haptic, setReminder, calendarFile, askReview, shareImage };
})();
