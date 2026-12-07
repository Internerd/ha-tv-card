import { t } from "./i18n";
import type { HomeAssistant } from "./types";

/** Version of these cards; the build puts in the integration version. */
export const CARD_VERSION = "__CARD_VERSION__";

let told = false;

/**
 * Say once per page when Home Assistant runs a newer TV Planner than the
 * cards loaded here. Apps keep the page, and with it the old cards, open
 * across restarts until it is reloaded.
 */
export function checkVersion(el: HTMLElement, hass: HomeAssistant, version: string | undefined): void {
  if (told || !el.isConnected || !version || version === CARD_VERSION) return;
  if (CARD_VERSION.startsWith("__")) return; // built without the version
  told = true;
  el.dispatchEvent(
    new CustomEvent("hass-notification", {
      bubbles: true,
      composed: true,
      detail: {
        message: t(hass, "updated"),
        action: { text: t(hass, "reload"), action: () => location.reload() },
        duration: -1,
        dismissable: true,
      },
    }),
  );
}
