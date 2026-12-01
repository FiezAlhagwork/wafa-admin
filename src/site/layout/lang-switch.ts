/**
 * The cover with the logo: while the site opens and while its language changes. Shared by the language link, the
 * overlay that ends it and the script in <head>.
 * Its stages are classes on <html>, one added after another; the styles are in globals.css.
 */

/** The overlay covers the page. On from the click (or the opening) until the page is uncovered. */
const switching = "lang-switching";
/** The new page: the logo is there from the first frame, without coming in again. */
const covered = "lang-covered";
/** The site is opening, on a full page load: the logo comes in, and the cover waits for the page to load. */
const intro = "lang-intro";
/** The logo fades out, the overlay stays. */
const logoOut = "lang-logo-out";
/** The overlay lifts off the page. */
const lift = "lang-lift";
/** The switch is over: the hero's lines come in. Stays until the next switch. */
const arrived = "lang-arrived";

const storageKey = "lang-switch";

/** The overlay never waits longer than this for a new page. */
const giveUpAfter = 10000;
/** While the site opens, the longest wait for its images and fonts. */
const longestLoad = 5000;

let giveUpTimer: ReturnType<typeof setTimeout> | undefined;

declare global {
  interface Window {
    /** Set by the script in <head>: uncovers the page if React never gets to it. */
    langSwitchTimer?: ReturnType<typeof setTimeout>;
    /** When the opening started (performance.now), also from that script. */
    langIntroStart?: number;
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
  root.classList.remove(covered, intro, logoOut, lift, arrived);
  root.classList.add(switching);
  giveUpTimer = setTimeout(endLangSwitch, giveUpAfter);
  try {
    sessionStorage.setItem(storageKey, "1");
  } catch {}
}

/** The new page starts covered. It can come with a new <html>, which has lost the classes. */
export function coverNewPage() {
  const root = document.documentElement;
  // The opening covered it already, and its logo is still coming in.
  if (root.classList.contains(intro)) return;
  root.classList.remove(logoOut, lift, arrived);
  root.classList.add(switching, covered);
}

/** Uncovers the page, one stage after the other. Returns the function that stops it. */
export function uncoverNewPage() {
  const root = document.documentElement;
  const times = langSwitchTimes();
  let timer: ReturnType<typeof setTimeout> | undefined;
  stopWaiting();

  const leave = () => {
    window.removeEventListener("load", afterLoad);
    timer = setTimeout(
      () => {
        root.classList.add(covered, logoOut);
        timer = setTimeout(() => {
          root.classList.add(lift);
          timer = setTimeout(endLangSwitch, times.lift);
        }, times.logoOut);
      },
      root.classList.contains(intro) ? introLeft() : times.hold,
    );
  };
  // The logo has come in and rested a moment, however fast the page was.
  const introLeft = () => Math.max(0, (window.langIntroStart ?? 0) + times.cover + times.logoOut - performance.now());
  const afterLoad = () => {
    clearTimeout(timer);
    leave();
  };

  if (root.classList.contains(intro) && document.readyState !== "complete") {
    window.addEventListener("load", afterLoad);
    timer = setTimeout(leave, longestLoad);
  } else {
    leave();
  }

  return () => {
    clearTimeout(timer);
    window.removeEventListener("load", afterLoad);
  };
}

export function endLangSwitch() {
  const root = document.documentElement;
  stopWaiting();
  if (root.classList.contains(switching)) root.classList.add(arrived);
  root.classList.remove(switching, covered, intro, logoOut, lift);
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
 * Runs in <head> before the first paint, so every full page load starts covered: in the middle of a switch the logo is
 * already there, otherwise the site is opening and the logo comes in. Without JavaScript nothing is ever covered.
 */
export const langSwitchScript = `(function(){var r=document.documentElement,s=null;try{s=sessionStorage.getItem("${storageKey}")}catch(e){}r.classList.add("${switching}",s?"${covered}":"${intro}");window.langIntroStart=performance.now();window.langSwitchTimer=setTimeout(function(){r.classList.remove("${switching}","${covered}","${intro}");try{sessionStorage.removeItem("${storageKey}")}catch(e){}},${giveUpAfter})})()`;
