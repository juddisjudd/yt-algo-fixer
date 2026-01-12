import puppeteer from "puppeteer";
import { CONFIG } from "./config";

console.log("▶ Opening Chrome for login...");
console.log(`▶ Profile: ${CONFIG.userDataDir}`);
console.log("");
console.log("📝 Log into your YouTube/Google account in the browser window.");
console.log("   When done, press ENTER here to close the browser.");
console.log("");

const browser = await puppeteer.launch({
  headless: false,
  channel: "chrome",
  userDataDir: CONFIG.userDataDir,
  args: [
    "--start-maximized",
    "--disable-blink-features=AutomationControlled"
  ],
  ignoreDefaultArgs: ["--enable-automation"]
});

const pages = await browser.pages();
const page = pages[0] || await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
await page.goto("https://accounts.google.com");

process.stdin.resume();
process.stdin.once("data", async () => {
  console.log("✔ Closing browser - your login is saved!");
  await browser.close();
  process.exit(0);
});
