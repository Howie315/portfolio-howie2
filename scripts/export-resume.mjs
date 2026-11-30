import { chromium } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Print the editable HTML source so the download and browser view stay aligned.
const browser = await chromium.launch({ channel: "chromium" });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve("public/resume.html")).href);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: resolve("public/Howie_Nguyen_Resume.pdf"),
    format: "Letter",
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: false,
    tagged: true,
  });
  console.log(
    "Exported public/Howie_Nguyen_Resume.pdf from public/resume.html",
  );
} finally {
  await browser.close();
}
