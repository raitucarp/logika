/** Small scripts written into every page's head, so they run before the first paint and before React. */
import { CONSENT_STORAGE_KEY } from "./consent-store";

/** On <html> while the visitor has said no: the stylesheet then hides every element marked `gamified`. */
export const PROGRESS_ATTRIBUTE = "data-progress";
export const PROGRESS_OFF = "off";

/**
 * Google's start snippet. It only opens a queue on the page: nothing reaches Google until the visitor agrees and
 * the tag itself is loaded. They agree to visit statistics only, so every advertising use stays off.
 */
const TAG_START_SCRIPT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
gtag('js', new Date());`;

/** Hides points and badges before the first paint for a visitor who said no, so they never flash up. */
const PROGRESS_SWITCH_SCRIPT = `try{if(localStorage.getItem('${CONSENT_STORAGE_KEY}')==='denied')document.documentElement.setAttribute('${PROGRESS_ATTRIBUTE}','${PROGRESS_OFF}');}catch(e){}`;

export const EARLY_SCRIPT = {
  __html: `${TAG_START_SCRIPT}\n${PROGRESS_SWITCH_SCRIPT}`,
};
