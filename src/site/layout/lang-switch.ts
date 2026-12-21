/**
 * The cover with the logo while the site's language changes (opening the site shows the page straight away).
 * Shared by the language link, the overlay that ends it and the script in <head>.
 * Its stages are classes on <html>, one added after another; the styles are in globals.css.
 */

/** The overlay covers the page. On from the click until the new page is uncovered. */
const switching = "lang-switching";
/** The new page: the logo is there from the first frame, without coming in again. */
const covered = "lang-covered";
/** The logo fades out, the overlay stays. */
const logoOut = "lang-logo-out";
/** The overlay lifts off the page. */
const lift = "lang-lift";
/** The switch is over: the hero's lines come in. Stays until the next switch. */
const arrived = "lang-arrived";

const storageKey = "lang-switch";

/** The overlay never waits longer than this for a new page. */
const giveUpAfter = 10000;

let giveUpTimer: ReturnType<typeof setTimeout> | undefined;

declare global {
  interface Window {
    /** Set by the script in <head>: uncovers the page if React never gets to it. */
    langSwitchTimer?: ReturnType<typeof setTimeout>;
  }
}

/**
 * How long each stage takes, in ms. `cover`: the logo comes in (0.9s) and rests a moment before the page changes.
 * The fades and the lift themselves are in globals.css and have the same lengths.
 */
export function langSwitchTimes() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduce
    ? { cover: 100, hold: 100, logoOut: 100, lift: 100 }
    : { cover: 1000, hold: 800, logoOut: 400, lift: 600 };
}

function stopWaiting() {
  clearTimeout(giveUpTimer);
  clearTimeout(window.langSwitchTimer);
}

// Storage can be blocked (private windows, site data turned off): the switch still works, without the cover on reload.
export function startLangSwitch() {
  const root = document.documentElement;
  stopWaiting();
  root.classList.remove(covered, logoOut, lift, arrived);
  root.classList.add(switching);
  giveUpTimer = setTimeout(endLangSwitch, giveUpAfter);
  try {
    sessionStorage.setItem(storageKey, "1");
  } catch {}
}

/** The new page starts covered. It can come with a new <html>, which has lost the classes. */
export function coverNewPage() {
  const root = document.documentElement;
  root.classList.remove(logoOut, lift, arrived);
  root.classList.add(switching, covered);
}

/** Uncovers the page, one stage after the other. Returns the function that stops it. */
export function uncoverNewPage() {
  const root = document.documentElement;
  const times = langSwitchTimes();
  let timer: ReturnType<typeof setTimeout> | undefined;
  stopWaiting();

  // The logo rests a moment, fades out, then the overlay lifts off.
  timer = setTimeout(() => {
    root.classList.add(covered, logoOut);
    timer = setTimeout(() => {
      root.classList.add(lift);
      timer = setTimeout(endLangSwitch, times.lift);
    }, times.logoOut);
  }, times.hold);

  return () => clearTimeout(timer);
}

export function endLangSwitch() {
  const root = document.documentElement;
  stopWaiting();
  if (root.classList.contains(switching)) root.classList.add(arrived);
  root.classList.remove(switching, covered, logoOut, lift);
  try {
    sessionStorage.removeItem(storageKey);
  } catch {}
}

export function isLangSwitching() {
  if (document.documentElement.classList.contains(switching)) return true;
  try {
    return sessionStorage.getItem(storageKey) !== null;
  } catch {
    return false;
  }
}

/**
 * Runs in <head> before the first paint. In the middle of a language switch (a full page load of the new language),
 * the new page starts covered with the logo already there. Any other load (opening the site) shows the page straight
 * away. Without JavaScript nothing is ever covered.
 */
export const langSwitchScript = `(function(){var r=document.documentElement,s=null;try{s=sessionStorage.getItem("${storageKey}")}catch(e){}if(!s)return;r.classList.add("${switching}","${covered}");window.langSwitchTimer=setTimeout(function(){r.classList.remove("${switching}","${covered}");try{sessionStorage.removeItem("${storageKey}")}catch(e){}},${giveUpAfter})})()`;
