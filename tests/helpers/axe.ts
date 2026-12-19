import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/**
 * Accessibility check of the whole page. Sections below the opening are drawn
 * only near the screen (platform.css), and axe cannot judge the contrast of
 * undrawn text, so everything is drawn first.
 */
export async function axe(page: Page): Promise<AxeBuilder> {
  await page.addStyleTag({ content: "main > .ds-section { content-visibility: visible !important; }" });
  return new AxeBuilder({ page });
}
