import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const cli = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));

// Always build current sources: direct node --test also cannot reuse a stale build.
async function buildCurrentSources() {
  const child = spawn(process.execPath, [cli, "build"], { cwd: project });
  let output = "";
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", data => { output = (output + data).slice(-16000); });
  const timer = setTimeout(() => child.kill("SIGKILL"), 120000);
  try {
    const [code] = await once(child, "exit");
    assert.equal(code, 0, `Fresh build failed or timed out:\n${output}`);
  } finally { clearTimeout(timer); }
}

function waitForOwnServer(child) {
  return new Promise((resolve, reject) => {
    let output = "";
    const finish = (error, base) => {
      clearTimeout(timer);
      child.off("error", onError);
      child.off("exit", onExit);
      if (error) reject(error); else resolve(base);
    };
    const onError = error => finish(new Error(`Server startup failed: ${error.message}\n${output}`));
    const onExit = (code, signal) => finish(new Error(`Server exited during startup (${code}, ${signal}):\n${output}`));
    const timer = setTimeout(() => finish(new Error(`Server startup timeout:\n${output}`)), 30000);
    child.on("error", onError);
    child.on("exit", onExit);
    for (const stream of [child.stdout, child.stderr]) {
      stream.on("data", data => {
        output = (output + data).slice(-16000);
        const address = output.match(/http:\/\/127\.0\.0\.1:(\d+)/);
        if (address && Number(address[1]) > 0 && /Ready in/.test(output))
          finish(null, address[0]);
      });
    }
  });
}

test("production HTML, SEO, internal links, images and retired email endpoint", async (t) => {
  await buildCurrentSources();
  const buildId = readFileSync(new URL("../.next/BUILD_ID", import.meta.url), "utf8").trim();
  // Port 0 is allocated by the OS to this child; never probe a preexisting server.
  const child = spawn(process.execPath, [cli, "start", "-H", "127.0.0.1", "-p", "0"], {
    cwd: project,
    env: { ...process.env, FORCE_COLOR: "0" },
  });
  try {
    const base = await waitForOwnServer(child);
    assert.equal(child.exitCode, null);
    t.diagnostic(`Own production server: ${base}; fresh build: ${buildId}`);
    const manifestPath = `/_next/static/${buildId}/_buildManifest.js`;
    const manifest = await fetch(base + manifestPath, { signal: AbortSignal.timeout(10000) });
    assert.equal(manifest.status, 200, "Server must serve the fresh build ID");
    assert.equal(await manifest.text(), readFileSync(new URL(`../.next/static/${buildId}/_buildManifest.js`, import.meta.url), "utf8"));
    const res = await fetch(base);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("cache-control"), /max-age=0/);
    assert.match(res.headers.get("cache-control"), /must-revalidate/);
    const html = await res.text();
    assert.doesNotMatch(html, /connect\.facebook|facebook\.com\/tr|fbevents/);
    const staticPaths = [...new Set([...html.matchAll(/(?:src|href)="([^" ]*\/_next\/static\/[^" ]+)"/g)].map(m => m[1]))];
    assert.ok(staticPaths.some(p => p.endsWith(".js")));
    assert.ok(staticPaths.some(p => p.endsWith(".css")));
    for (const path of staticPaths) {
      const asset = await fetch(base + path);
      assert.equal(asset.status, 200);
      assert.match(asset.headers.get("cache-control"), /max-age=31536000/);
      assert.match(asset.headers.get("cache-control"), /immutable/);
      assert.doesNotMatch(asset.headers.get("cache-control"), /no-store/);
    }
    const retired = await fetch(base + "/api/quote");
    assert.match(retired.headers.get("cache-control"), /no-store/);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
    assert.match(html, /<html lang="es-MX"/);
    assert.match(
      html,
      /<link rel="canonical" href="https:\/\/www.coversbywashpool.com\/?"/,
    );
    assert.match(html, /property="og:image"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    const json = html.match(
      /<script type="application\/ld\+json">(.*?)<\/script>/s,
    );
    assert.ok(json);
    const data = JSON.parse(json[1]);
    assert.equal(data["@graph"][0]["@type"], "Organization");
    assert.equal(data["@graph"][1]["@type"], "Product");
    assert.equal(
      data["@graph"][1].offers,
      undefined,
      "No invented fixed full-cover price",
    );
    assert.ok(html.includes("¿Cuánto cuesta una cubierta térmica a medida?"));
    assert.ok(
      html.includes("El precio base es de $121 MXN por metro cuadrado."),
    );
    assert.ok(!html.includes("chat.visitoai.com"), "Visito widget removed");
    assert.ok(
      html.includes("floating-whatsapp"),
      "Native floating WhatsApp contact is present",
    );
    assert.doesNotMatch(
      html,
      /Envíos en México|Envío a toda la República|Atendemos pedidos en México|otras partes de México/,
    );
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(html.includes(`id="${id}"`), `Anchor ${id} exists`);
    const links = [...html.matchAll(/href="(https:\/\/wa\.me\/[^" ]+)"/g)].map(
      (x) => x[1].replaceAll("&amp;", "&"),
    );
    assert.ok(links.length >= 6);
    for (const url of links)
      assert.equal(new URL(url).pathname, "/524424375325");
    for (const path of ["/sitemap.xml", "/robots.txt"]) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /https:\/\/www.coversbywashpool.com/);
    }
    for (const method of ["GET", "POST"])
      assert.equal((await fetch(base + "/api/quote", { method })).status, 404);
    const photoFiles = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url)),
    ).dependencies;
    assert.equal(photoFiles.resend, undefined);
    const srcs = new Set(
      [...html.matchAll(/src="([^\"]+)"/g)]
        .map((x) => x[1].replaceAll("&amp;", "&"))
        .filter((x) => x.startsWith("/_next/image")),
    );
    assert.ok(srcs.size >= 8);
    for (const src of srcs) {
      const image = await fetch(base + src);
      assert.equal(image.status, 200, src);
      assert.match(image.headers.get("content-type"), /^image\//);
    }
  } finally {
    child.kill("SIGTERM");
    if (child.exitCode === null && child.signalCode === null) {
      const timer = setTimeout(() => child.kill("SIGKILL"), 5000);
      try { await once(child, "exit"); } finally { clearTimeout(timer); }
    }
  }
});
