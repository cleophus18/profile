export default async function run(page, ui) {
  await page.waitForTimeout(4000);
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.waitForTimeout(800);

  const grid = await page.locator(".contrib-grid").boundingBox();
  await page.screenshot({
    path: "g-grid.png",
    clip: {
      x: Math.max(0, grid.x - 16),
      y: Math.max(0, grid.y - 60),
      width: Math.min(grid.width + 32, 1300),
      height: grid.height + 80,
    },
  });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: "g-top.png" });

  const colours = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      return el ? getComputedStyle(el).backgroundColor : null;
    };
    return {
      empty: pick(".contrib-weeks .contrib-cell.level-0"),
      filled: pick(".contrib-weeks .contrib-cell.level-3"),
      high: pick(".contrib-weeks .contrib-cell.level-4"),
    };
  });

  return {
    cellCount: await page.locator(".contrib-cell").count(),
    emptyCells: await page.locator(".contrib-cell.level-0").count(),
    filledCells: await page
      .locator(
        ".contrib-cell.level-1, .contrib-cell.level-2, .contrib-cell.level-3, .contrib-cell.level-4",
      )
      .count(),
    colours,
    foot: await page.locator(".contrib-foot").innerText(),
  };
}
