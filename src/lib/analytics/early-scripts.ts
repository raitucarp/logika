/** Small scripts written into every page's head, so they run before the first paint and before React. */
import { CONSENT_STORAGE_KEY } from "./consent-store";
import { analyticsService } from "./service";

/** On <html> while the visitor has said no: the stylesheet then hides every element marked `gamified`. */
export const PROGRESS_ATTRIBUTE = "data-progress";
export const PROGRESS_OFF = "off";

/** Hides points and badges before the first paint for a visitor who said no, so they never flash up. */
const PROGRESS_SWITCH_SCRIPT = `try{if(localStorage.getItem('${CONSENT_STORAGE_KEY}')==='denied')document.documentElement.setAttribute('${PROGRESS_ATTRIBUTE}','${PROGRESS_OFF}');}catch(e){}`;

export const EARLY_SCRIPT = {
  __html: `${analyticsService.startScript}\n${PROGRESS_SWITCH_SCRIPT}`,
};
