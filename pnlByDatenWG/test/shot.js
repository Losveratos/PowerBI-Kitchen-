// renders test.html headless and writes render-01.png … (slices); fails on page errors
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1040, height: 3400 } });
    let errors = 0;
    page.on("console", m => { if (m.type() === "error") { errors++; console.log("[console]", m.text()); } });
    page.on("pageerror", e => { errors++; console.log("[pageerror]", e.message); });
    await page.goto("file://" + __dirname + "/test.html");
    await page.waitForTimeout(600);
    // geometry check: no SVG label may be clipped by its svg viewport. 1.10: a label set at x = 0
    // (sparkline month "Jan" in p6) reports the side bearing of its first glyph: the "J" of Segoe UI
    // has its box 1.0 px left of the pen position at 8 px. That overhang (up to 1.5 px, only for a
    // label that starts at its viewport edge) is the font, not the layout; everything else keeps 0.5 px
    const clipped = await page.evaluate(() => {
        const bad = [];
        document.querySelectorAll("svg text").forEach(t => {
            const svg = t.ownerSVGElement;
            const b = t.getBBox();
            const w = parseFloat(svg.getAttribute("width"));
            const atEdge = (t.getAttribute("text-anchor") || "start") === "start" && parseFloat(t.getAttribute("x") || "1") === 0;
            if (b.x < (atEdge ? -1.5 : -0.5) || b.x + b.width > w + 0.5) { bad.push(t.textContent + " (" + b.x.toFixed(1) + ")"); }
        });
        return bad;
    });
    // 160 stages on one page (about 135,000 px): newer Chromium refuses a screenshot that tall, so the page is
    // saved in viewport-high slices render-01.png, render-02.png …
    const step = page.viewportSize().height;
    await page.setViewportSize({ width: await page.evaluate(() => document.documentElement.scrollWidth), height: step });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let shots = 0;
    for (let y = 0; y < total; y += step) {
        await page.evaluate(top => window.scrollTo({ left: 0, top, behavior: "instant" }), y);
        shots++;
        await page.screenshot({ path: __dirname + "/render-" + String(shots).padStart(2, "0") + ".png", timeout: 60000 });
    }
    await browser.close();
    if (clipped.length > 0) {
        console.error(clipped.length + " clipped svg labels: " + clipped.slice(0, 5).join(", "));
        process.exit(1);
    }
    if (errors > 0) { console.error(errors + " render errors"); process.exit(1); }
    console.log("render ok — see test/render-01.png to render-" + String(shots).padStart(2, "0") + ".png");
})();
