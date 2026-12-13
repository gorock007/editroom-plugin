#!/usr/bin/env node
/**
 * Cross-platform Edit Room licence & bundle helper (macOS Apple Silicon & Intel, Windows, Linux).
 *   editroom-licence get [KEY] [--out DIR]   verify key (the saved one when none is given), download latest bundle +
 *                                            verify sha256, save key; last line printed to stdout is the bundle path
 *   editroom-licence update [--out DIR]      check saved key against installed version; prints "up to date <ver>"
 *                                            or downloads newer bundle (last line = bundle path)
 *   editroom-licence release                 release this computer from the licence's device limit
 *   editroom-licence show                    show masked key, hashed machine id, installed version, delivery site
 *
 * Sends only the licence key, a 16-hex SHA-256 hash of this computer's hardware UUID, and the installed version.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();
const IS_MAC = process.platform === "darwin";
const IS_WIN = process.platform === "win32";

const SITE = (
  process.env.EDITROOM_DELIVERY_URL ||
  (fs.existsSync(path.join(HERE, "delivery-url")) ? fs.readFileSync(path.join(HERE, "delivery-url"), "utf8").trim() : "")
).replace(/\/+$/, "");
const KEYFILE = process.env.EDITROOM_LICENCE_FILE || path.join(HOME, ".editroom", "licence");
const SETTINGS_FILE = process.env.EDITROOM_SETTINGS || path.join(HOME, ".editroom", "settings.json");

const KEY_RE = /^ER-[A-Za-z0-9]{8,64}-[0-9A-Za-z]{10}$/;
const NAME_RE = /^editroom-[A-Za-z0-9._-]+\.tar\.gz$/;
const SHA_RE = /^[0-9a-f]{64}$/;
const VER_RE = /^[A-Za-z0-9._-]+$/;

export class LicenceError extends Error {}

function die(msg) {
  throw new LicenceError(msg);
}

function isLoopbackUrl(u) {
  return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(u);
}

function assertSite() {
  if (!SITE || (!SITE.startsWith("https://") && !isLoopbackUrl(SITE))) {
    die("no download site is set up in this plugin yet (delivery-url)");
  }
}

/** Stable per-machine hardware ID, hashed with SHA-256 (first 16 hex chars). Preserves macOS hash format. */
export function machineId() {
  let raw = "";
  if (IS_MAC) {
    try {
      const out = execFileSync("ioreg", ["-rd1", "-c", "IOPlatformExpertDevice"], { encoding: "utf8", timeout: 5000 });
      const m = out.match(/"IOPlatformUUID"\s*=\s*"([^"]+)"/);
      if (m) raw = m[1].trim();
    } catch {}
  } else if (IS_WIN) {
    try {
      const out = execFileSync(
        "reg",
        ["query", "HKLM\\SOFTWARE\\Microsoft\\Cryptography", "/v", "MachineGuid"],
        { encoding: "utf8", timeout: 5000, windowsHide: true },
      );
      const m = out.match(/MachineGuid\s+REG_SZ\s+([0-9a-fA-F-]+)/);
      if (m) raw = m[1].trim();
    } catch {}
    if (!raw) {
      try {
        const out = execFileSync(
          "powershell",
          ["-NoProfile", "-Command", "(Get-CimInstance Win32_ComputerSystemProduct).UUID"],
          { encoding: "utf8", timeout: 5000, windowsHide: true },
        ).trim();
        if (out && !/^0+$/.test(out.replace(/-/g, ""))) raw = out;
      } catch {}
    }
  } else {
    for (const p of ["/etc/machine-id", "/var/lib/dbus/machine-id"]) {
      try {
        const v = fs.readFileSync(p, "utf8").trim();
        if (v) {
          raw = v;
          break;
        }
      } catch {}
    }
  }
  if (!raw) {
    // Fallback for sandboxed shells (e.g. Claude Code sandbox on macOS where ioreg is blocked):
    // persist a per-install machine UUID next to the licence file so updates stay bound to this computer.
    const fallbackFile = path.join(path.dirname(KEYFILE), "machine-id");
    try {
      raw = fs.readFileSync(fallbackFile, "utf8").trim();
    } catch {}
    if (!raw) {
      raw = crypto.randomUUID();
      try {
        fs.mkdirSync(path.dirname(fallbackFile), { recursive: true });
        fs.writeFileSync(fallbackFile, `${raw}\n`, { encoding: "utf8", mode: 0o600 });
      } catch {}
    }
  }
  return crypto.createHash("sha256").update(`editroom:${raw}`).digest("hex").slice(0, 16);
}

function readSettings() {
  try {
    const parsed = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function runtimeDir() {
  const s = readSettings();
  const rt = typeof s.runtime === "string" && s.runtime ? s.runtime : path.join(HOME, "Edit Room", ".runtime");
  if (rt === "~") return HOME;
  if (rt.startsWith("~/") || (IS_WIN && rt.startsWith("~\\"))) return path.join(HOME, rt.slice(2));
  return rt;
}

function installedVersion() {
  try {
    return fs.readFileSync(path.join(runtimeDir(), "VERSION"), "utf8").trim();
  } catch {
    return "";
  }
}

function savedKey() {
  try {
    return fs.readFileSync(KEYFILE, "utf8").replace(/\s+/g, "");
  } catch {
    return "";
  }
}

function saveKey(key, keyFile = KEYFILE) {
  fs.mkdirSync(path.dirname(keyFile), { recursive: true });
  fs.writeFileSync(keyFile, `${key}\n`, { encoding: "utf8", mode: 0o600 });
  if (!IS_WIN) {
    try {
      fs.chmodSync(keyFile, 0o600);
    } catch {}
  }
}

async function askBundle(key, machine, extra = {}, site = SITE) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${site}/api/bundle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, machine, ...extra }),
        signal: AbortSignal.timeout(60_000),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {}
      return { status: res.status, data };
    } catch (e) {
      lastErr = e;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  die(`couldn't reach ${site} (is this computer online? ${lastErr?.message || ""})`.trim());
}

async function downloadVerified(url, dest, expectedSha, site = SITE) {
  const part = `${dest}.part`;
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30 * 60_000) });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const finalUrl = res.url || url;
      if (!finalUrl.startsWith("https://") && !(isLoopbackUrl(site) && isLoopbackUrl(finalUrl))) {
        throw new Error("download redirected to an unsafe URL scheme");
      }
      const hash = crypto.createHash("sha256");
      const out = fs.createWriteStream(part);
      const src = Readable.fromWeb(res.body);
      src.on("data", (chunk) => hash.update(chunk));
      await pipeline(src, out);
      const got = hash.digest("hex");
      if (got !== expectedSha) {
        fs.rmSync(part, { force: true });
        die("the download was damaged (checksum); run it again");
      }
      fs.renameSync(part, dest);
      return;
    } catch (e) {
      fs.rmSync(part, { force: true });
      if (e instanceof LicenceError) throw e;
      lastErr = e;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  die(`the download stopped (${lastErr?.message || "network error"}); run it again`);
}

export async function fetchBundle(key, outDir, have = "", opts = {}) {
  const site = (opts.site ?? SITE).replace(/\/+$/, "");
  const keyFile = opts.keyFile ?? KEYFILE;
  if (!site || (!site.startsWith("https://") && !isLoopbackUrl(site))) {
    die("no download site is set up in this plugin yet (delivery-url)");
  }
  if (!KEY_RE.test(key || "")) die("that doesn't look like an Edit Room licence key (ER-...)");
  const extra = have && VER_RE.test(have) ? { have } : {};
  const machine = machineId();
  const { status, data } = await askBundle(key, machine, extra, site);
  if (status !== 200) die(data?.error || `the download site answered ${status}`);
  saveKey(key, keyFile);
  if (data.upToDate === true) {
    const line = `up to date ${data.version || ""}`.trim();
    if (!opts.quiet) console.log(line);
    return { upToDate: true, version: data.version || "", line };
  }
  const { name, sha256, url, size, version } = data;
  if (!NAME_RE.test(String(name || ""))) die("the download site sent an odd file name");
  if (!SHA_RE.test(String(sha256 || ""))) die("the download site sent no checksum");
  if (typeof url !== "string" || (!url.startsWith("https://") && !(isLoopbackUrl(site) && isLoopbackUrl(url)))) {
    die("the download site sent an unsafe download link");
  }
  fs.mkdirSync(outDir, { recursive: true });
  const mb = typeof size === "number" && Number.isFinite(size) ? ` (${Math.floor(size / 1048576)} MB)` : "";
  if (!opts.quiet) process.stderr.write(`downloading Edit Room ${version || ""}${mb}...\n`);
  const dest = path.join(outDir, name);
  await downloadVerified(url, dest, sha256, site);
  if (!opts.quiet) console.log(dest);
  return { upToDate: false, version: version || "", dest };
}

function usage() {
  console.log(
    [
      "editroom-licence: get Edit Room's bundle with a licence key.",
      "  editroom-licence get [KEY] [--out DIR]   check the key (the saved one when none is given), download and verify the latest bundle",
      "  editroom-licence update [--out DIR]      check for updates with the saved key",
      "  editroom-licence release                 free this computer from the key's device limit",
      "  editroom-licence show                    show saved key (masked), machine id, version, and site",
    ].join("\n"),
  );
}

async function main() {
  let outDir = path.join(HOME, "Edit Room", ".downloads");
  const pos = [];
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" && i + 1 < argv.length) {
      outDir = argv[++i];
    } else {
      pos.push(argv[i]);
    }
  }
  const cmd = pos[0] || "";
  if (!cmd || cmd === "-h" || cmd === "--help") {
    usage();
    return;
  }
  assertSite();
  if (cmd === "get") {
    const k = pos[1] || savedKey();
    if (!k) die("no saved licence key on this computer: run editroom-licence get <KEY>");
    await fetchBundle(k, outDir);
    return;
  }
  if (cmd === "update") {
    const k = savedKey();
    if (!k) die("no saved licence key on this computer: run editroom-licence get <KEY>");
    await fetchBundle(k, outDir, installedVersion());
    return;
  }
  if (cmd === "release") {
    const k = savedKey();
    if (!k) die("no saved licence key on this computer");
    if (!KEY_RE.test(k)) die("saved licence key is malformed");
    const machine = machineId();
    const { status, data } = await askBundle(k, machine, { release: true });
    if (status !== 200) die(data?.error || `answered ${status}`);
    if (data.released === true) {
      console.log(`this computer no longer counts toward the key (${data.macs} of ${data.limit} in use)`);
    } else {
      console.log(`this computer wasn't counted (${data.macs} of ${data.limit} in use)`);
    }
    return;
  }
  if (cmd === "show") {
    const k = savedKey();
    console.log(`key:  ${k ? `${k.slice(0, 7)}...${k.slice(-4)}` : "none saved"}`);
    console.log(`id:   ${machineId()}`);
    console.log(`have: ${installedVersion()}`);
    console.log(`site: ${SITE}`);
    return;
  }
  usage();
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  main().catch((e) => {
    process.stderr.write(`editroom-licence: ${e?.message || String(e)}\n`);
    process.exit(1);
  });
}
