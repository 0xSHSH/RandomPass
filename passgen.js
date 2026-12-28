"use strict";
const sets = [
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  '~`!@#$%^&*()_-+={[}]|:;"<,>.?/',
];

// Count valid strings by inclusion-exclusion, keeping integer precision.
function possibilities(groups, n) {
  let count = 0n;
  for (let mask = 0; mask < 2 ** groups.length; mask++) {
    let size = 0,
      sign = 1n;
    groups.forEach((g, i) => {
      if (mask & (1 << i)) size += g.length;
      else sign = -sign;
    });
    count += sign * BigInt(size) ** BigInt(n);
  }
  return count;
}
function generate(groups, n) {
  if (
    !groups.length ||
    !Number.isInteger(n) ||
    n < groups.length ||
    n > 128 ||
    groups.some((g) => !g.length)
  )
    throw Error("Invalid settings");
  const alphabet = groups.join("");
  const limit = 256 - (256 % alphabet.length);
  const bytes = new Uint8Array(512);
  // Reject incomplete byte buckets, then reject strings missing a required class.
  for (let attempt = 0; attempt < 512; attempt++) {
    let value = "";
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < limit) value += alphabet[byte % alphabet.length];
      if (value.length === n) break;
    }
    if (
      value.length === n &&
      groups.every((g) => Array.from(value).some((c) => g.includes(c)))
    )
      return value;
  }
  throw Error("Generation unavailable");
}
function start() {
  const el = (id) => document.getElementById(id);
  const checks = [...document.querySelectorAll("#groups input")],
    skip = document.querySelector("#avoid input"),
    slider = el("length"),
    result = el("result"),
    meter = document.querySelector("meter");
  let secret = "",
    hidden = false,
    mode = "standard",
    revision = 0;
  function display() {
    result.value = hidden ? "•".repeat(secret.length) : secret;
    el("mask").textContent = hidden ? "Show" : "Hide";
    el("copy").disabled = el("clear").disabled = el("mask").disabled = !secret;
  }
  function clear() {
    revision++;
    secret = "";
    display();
    meter.value = 0;
    el("strength").textContent = "";
    el("status").textContent = "";
  }
  function roll() {
    clear();
    const groups = sets
      .filter((s, i) => checks[i].checked)
      .map((s) => (skip.checked ? s.replace(/[0O1Il|]/g, "") : s));
    slider.min = String(Math.max(1, groups.length));
    const n = Number(slider.value);
    el("count").textContent = n;
    if (!groups.length) {
      el("status").textContent = "Choose at least one character group.";
      return;
    }
    try {
      secret = generate(groups, n);
      const bits = Math.floor(Math.log2(Number(possibilities(groups, n))));
      meter.value = bits;
      el("strength").textContent =
        bits +
        " bits · " +
        (bits < 60 ? "Short" : bits < 100 ? "Moderate" : "Strong");
      el("status").textContent =
        bits < 60 ? "Low randomness. Use a longer password if allowed." : "";
      display();
    } catch {
      clear();
      el("status").textContent = "Generation failed. Check Web Crypto support.";
    }
  }
  function preset(name) {
    mode = name;
    for (const id of ["standard", "readable", "pin"])
      el(id).setAttribute("aria-pressed", id === name);
    el("groups").hidden = el("avoid").hidden = name === "pin";
    checks.forEach(
      (input, i) =>
        (input.checked =
          name === "pin" ? i === 2 : name === "standard" || i !== 3),
    );
    skip.checked = name === "readable";
    slider.max = name === "pin" ? 12 : 128;
    slider.value = name === "pin" ? 6 : 20;
    roll();
  }
  for (const id of ["standard", "readable", "pin"])
    el(id).onclick = () => preset(id);
  for (const input of [...checks, skip])
    input.onchange = () => {
      if (mode === "readable") {
        mode = "standard";
        el("readable").setAttribute("aria-pressed", false);
        el("standard").setAttribute("aria-pressed", true);
      }
      roll();
    };
  slider.oninput = roll;
  el("roll").onclick = roll;
  el("clear").onclick = () => {
    clear();
    el("status").textContent = "Result cleared. Clipboard unchanged.";
  };
  el("mask").onclick = () => {
    hidden = !hidden;
    display();
  };
  el("theme").onclick = () =>
    (el("theme").textContent = document.body.classList.toggle("light")
      ? "Dark mode"
      : "Light mode");
  el("copy").onclick = async () => {
    const current = revision;
    try {
      await navigator.clipboard.writeText(secret);
      if (current === revision)
        el("status").textContent =
          "Copied. Clipboard history may retain this value.";
    } catch {
      if (current === revision) {
        if (!hidden) {
          result.focus();
          result.select();
        }
        el("status").textContent = hidden
          ? "Show the result to copy manually."
          : "Selected. Use your device’s Copy command.";
      }
    }
  };
  preset("standard");
}
if (typeof document !== "undefined") start();
if (typeof module !== "undefined")
  module.exports = { generate, possibilities, sets };
