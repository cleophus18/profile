export default async function run(page, ui) {
  await page.waitForTimeout(4600);
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.waitForTimeout(600);

  const img = await page.locator(".contributions-image").boundingBox();
  await page.screenshot({
    path: "v-chart.png",
    clip: { x: img.x, y: img.y, width: img.width, height: img.height },
  });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: "v-top.png" });

  return {
    filter: await page
      .locator(".contributions-image")
      .evaluate((e) => getComputedStyle(e).filter),
    chartLoaded: await page
      .locator(".contributions-image")
      .evaluate((e) => ({ complete: e.complete, w: e.naturalWidth })),
    repoCount: await page.locator(".github-summary strong").first().innerText(),
  };
}
