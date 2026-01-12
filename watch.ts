import puppeteer from "puppeteer";
import { CHANNELS } from "./channels";
import { CONFIG } from "./config";

const log = {
  info: (msg: string) => console.log(`▶ ${msg}`),
  ok: (msg: string) => console.log(`✔ ${msg}`),
  skip: (msg: string) => console.log(`↷ ${msg}`),
  err: (msg: string) => console.error(`✖ ${msg}`)
};

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min) + min);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const sleepWithCountdown = async (ms: number, label: string) => {
  const totalSec = Math.ceil(ms / 1000);
  for (let remaining = totalSec; remaining > 0; remaining--) {
    const pct = Math.round(((totalSec - remaining) / totalSec) * 100);
    const bar = "█".repeat(Math.floor(pct / 5)) + "░".repeat(20 - Math.floor(pct / 5));
    process.stdout.write(`\r⏳ ${label}: ${bar} ${pct}% (${remaining}s remaining)   `);
    await sleep(1000);
  }
  process.stdout.write("\r" + " ".repeat(70) + "\r");
};

const isShort = (url: string) => url.includes("/shorts/");

const shuffle = <T>(arr: T[]): T[] => 
  [...arr].sort(() => Math.random() - 0.5);

async function main() {
  log.info("Launching browser...");
  log.info(`Profile: ${CONFIG.userDataDir}`);

  const browser = await puppeteer.launch({
    headless: CONFIG.headless,
    channel: "chrome",
    userDataDir: CONFIG.userDataDir,
    args: [
      "--mute-audio",
      "--start-maximized",
      "--disable-blink-features=AutomationControlled"
    ],
    ignoreDefaultArgs: ["--enable-automation"]
  });

  log.ok("Browser launched!");

  const pages = await browser.pages();
  const page = pages[0] || await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });

  log.info("Opening YouTube...");
  await page.goto("https://www.youtube.com");
  await sleep(3000);

  const channels = shuffle(CHANNELS);
  let totalWatched = 0;

  for (const channel of channels) {
    try {
      log.info(`Channel: ${channel}`);
      await page.goto(`${channel}/videos`, { waitUntil: "domcontentloaded" });
      await sleep(3000);

      const videos = await page.$$eval(
        "a#video-title-link",
        (els) => els.map((e) => (e as HTMLAnchorElement).href).filter((h) => h?.includes("/watch"))
      );

      log.info(`Found ${videos.length} videos`);
      let watched = 0;

      const shuffledVideos = shuffle(videos);

      for (const url of shuffledVideos) {
        if (watched >= CONFIG.maxVideosPerChannel) break;
        if (isShort(url)) {
          log.skip("Shorts skipped");
          continue;
        }

        try {
          log.info(`Watching: ${url}`);
          await page.goto(url, { waitUntil: "domcontentloaded" });
          await sleep(3000);

          const duration = await page.evaluate(() => {
            const v = document.querySelector("video");
            return v?.duration ?? 0;
          });

          if (!duration || duration < 30) {
            log.skip(`Skipping - duration too short (${Math.round(duration)}s)`);
            continue;
          }

          await page.evaluate(() => {
            const v = document.querySelector("video");
            if (v?.paused) v.play();
          });

          const ratio = CONFIG.minWatchRatio + Math.random() * (CONFIG.maxWatchRatio - CONFIG.minWatchRatio);
          const watchMs = duration * ratio * 1000;

          log.ok(`Duration: ${Math.round(duration)}s — watching ${Math.round(ratio * 100)}%`);

          await sleepWithCountdown(watchMs, "Watching");
          log.ok("Done watching!");

          if (Math.random() < CONFIG.likeChance) {
            try {
              const liked = await page.evaluate(() => {
                const likeBtn = document.querySelector('like-button-view-model button') as HTMLButtonElement;
                if (likeBtn && !likeBtn.getAttribute('aria-pressed')?.includes('true')) {
                  likeBtn.click();
                  return true;
                }
                return false;
              });
              if (liked) log.ok("👍 Liked!");
            } catch {}
          }

          if (Math.random() < CONFIG.viewCommentsChance) {
            try {
              await page.evaluate(() => {
                const comments = document.querySelector('#comments');
                comments?.scrollIntoView({ behavior: 'smooth' });
              });
              log.info("💬 Viewing comments...");
              await sleep(rand(3000, 6000));
              await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
            } catch {}
          }

          watched++;
          totalWatched++;

          const idleMs = rand(CONFIG.idleBetweenVideosMs[0], CONFIG.idleBetweenVideosMs[1]);
          await sleepWithCountdown(idleMs, "Waiting");
        } catch (err) {
          log.err(`Error on video: ${(err as Error).message}`);
          continue;
        }
      }

      log.ok(`Finished channel: ${channel} (watched ${watched} videos)`);
    } catch (err) {
      log.err(`Error on channel ${channel}: ${(err as Error).message}`);
      continue;
    }
  }

  log.ok(`Session complete! Watched ${totalWatched} videos across ${channels.length} channels.`);
  await browser.close();
}

main().catch((err) => {
  log.err(`Error: ${err.message}`);
  process.exit(1);
});
