import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const video = page.locator(".real-truck-video");
  await page.waitForFunction(() => {
    const v = document.querySelector(".real-truck-video");
    return v && !v.paused && v.currentTime > 0.4 && v.videoWidth > 0;
  });
  const before = await video.evaluate((v) => v.currentTime);
  await page.waitForFunction((t) => {
    const v = document.querySelector(".real-truck-video");
    return v.currentTime > t + 0.3;
  }, before);
  await page.getByRole("button", { name: "Pause truck video" }).click();
  await page.waitForFunction(
    () => document.querySelector(".real-truck-video").paused,
  );
  await page.screenshot({
    path: "artifacts/real-truck-desktop.png",
    fullPage: false,
  });
  await page.getByRole("button", { name: "Play truck video" }).click();
  await page.waitForFunction(
    () => !document.querySelector(".real-truck-video").paused,
  );
  await video.evaluate((v) => {
    v.currentTime = v.duration - 0.15;
  });
  await page.waitForFunction(
    () => document.querySelector(".real-truck-video").currentTime < 1,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await video.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector(".real-truck-video").paused,
  );
  await page.locator(".hero-cinematic").screenshot({
    path: "artifacts/real-truck-mobile.png",
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () => document.querySelector(".real-truck-video").paused,
  );
  const reduced = await browser.newPage({ reducedMotion: "reduce" });
  await reduced.goto("http://localhost:3000");
  await reduced.locator(".real-truck-video").waitFor();
  const reducedPaused = await reduced
    .locator(".real-truck-video")
    .evaluate((v) => v.paused);
  const media = await video.evaluate((v) => ({
    duration: v.duration,
    width: v.videoWidth,
    muted: v.muted,
    loop: v.loop,
    inline: v.playsInline,
  }));
  if (errors.length || overflow || !reducedPaused || media.width !== 1920)
    throw new Error(JSON.stringify({ errors, overflow, reducedPaused }));
  console.log(
    JSON.stringify({
      errors,
      overflow,
      reducedPaused,
      playback: "passed",
      pauseResume: "passed",
      loop: "passed",
      media,
    }),
  );
} finally {
  await browser.close();
}
