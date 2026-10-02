"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const colors = { teal: "#72e0c2", violet: "#a996fa", amber: "#edc17c" };
function selectTab(button) {
  const group = button.closest("[role=tablist]");
  group.querySelectorAll("[role=tab]").forEach((b) => {
    b.setAttribute("aria-selected", b === button ? "true" : "false");
    b.tabIndex = b === button ? 0 : -1;
  });
}
function bindTabKeyboard(group) {
  group.addEventListener("keydown", (e) => {
    const tabs = [...group.querySelectorAll("[role=tab]")];
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let next;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      next = (index + 1) % tabs.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });
}
const paired = [$("#input-video"), $("#hero-video")];
const pairPlaybackRate = 1.5;
function setPairRate(video) {
  video.defaultPlaybackRate = pairPlaybackRate;
  video.playbackRate = pairPlaybackRate;
}
let pairPaused = reducedMotion,
  pairChanging = false,
  pairVisible = false,
  switchVersion = 0;
paired.forEach((v) => {
  v.autoplay = false;
  setPairRate(v);
  v.addEventListener("loadedmetadata", () => setPairRate(v));
  v.pause();
});
const motionLabel = () => {
  $("#hero-pause").textContent = pairPaused ? "Play ▶" : "Pause Ⅱ";
  $("#hero-pause").setAttribute(
    "aria-label",
    pairPaused ? "Play paired videos" : "Pause paired videos",
  );
};
function pairPlay() {
  if (
    !pairPaused &&
    !pairChanging &&
    pairVisible &&
    !document.hidden &&
    $("#explainer").paused
  ) {
    paired.forEach((v) => {
      setPairRate(v);
      v.play().catch((error) => {
        if (error.name === "AbortError") return;
        pairPaused = true;
        pairPause();
        motionLabel();
      });
    });
  }
}
function pairPause() {
  paired.forEach((v) => v.pause());
}
function mediaMetadataReady(video) {
  return new Promise((resolve) => {
    if (video.readyState >= 1) return resolve(true);
    if (video.error) return resolve(false);
    const loaded = () => finish(true);
    const failed = () => finish(false);
    const finish = (ok) => {
      video.removeEventListener("loadedmetadata", loaded);
      video.removeEventListener("error", failed);
      resolve(ok);
    };
    video.addEventListener("loadedmetadata", loaded, { once: true });
    video.addEventListener("error", failed, { once: true });
  });
}
function alignPair(time) {
  if (paired[1].readyState >= 1 && Number.isFinite(paired[1].duration)) {
    paired[1].currentTime = Math.max(
      0,
      Math.min(time, paired[1].duration - 0.02),
    );
  }
}
function updateCaptureClock() {
  const t = paired[0].currentTime;
  $("#capture-time").textContent = Math.min(16, t).toFixed(1).padStart(4, "0");
  $("#capture-progress").style.width =
    `${Math.min(100, (100 * t) / (paired[0].duration || 16.2))}%`;
  if (
    !pairChanging &&
    !paired[0].paused &&
    paired[1].readyState >= 2 &&
    Math.abs(paired[1].currentTime - t) > 0.1
  )
    alignPair(t);
}
motionLabel();
$("#hero-pause").addEventListener("click", () => {
  pairPaused = !pairPaused;
  motionLabel();
  if (pairPaused) pairPause();
  else {
    alignPair(paired[0].currentTime);
    pairPlay();
  }
});
Promise.all(paired.map(mediaMetadataReady)).then((ready) => {
  if (ready.every(Boolean)) {
    alignPair(paired[0].currentTime);
    pairPlay();
  }
});
paired[0].addEventListener("timeupdate", updateCaptureClock);
$$("[data-view]").forEach((button) =>
  button.addEventListener("click", async () => {
    if (button.getAttribute("aria-selected") === "true") return;
    const version = ++switchVersion,
      offset = button.dataset.view;
    selectTab(button);
    pairChanging = true;
    pairPause();
    const time = paired[0].currentTime;
    const output = paired[1];
    output.preload = "auto";
    output.src = `assets/video/matched-${offset}m.mp4`;
    output.poster = `assets/video/result-${offset}m-poster.jpg`;
    output.setAttribute(
      "aria-label",
      `GeoV2V generated video at ${offset} metre vehicle-left offset`,
    );
    $("#hero-offset").textContent = offset + " m";
    output.load();
    setPairRate(output);
    const ready = await mediaMetadataReady(output);
    if (version !== switchVersion) return;
    // Metadata is enough to set the playback position. Do not wait for a
    // decoded frame or seek completion: metadata-only mobile loading can
    // otherwise leave the Play button guarded indefinitely.
    if (ready) alignPair(time);
    pairChanging = false;
    if (pairPaused) pairPause();
    else pairPlay();
  }),
);
let conceptPaused = reducedMotion;
const concept = $("#context-animation");
function conceptState() {
  $("#concept-pause").hidden = reducedMotion;
  $("#concept-motion-status").hidden = !reducedMotion;
  concept.classList.toggle("motion-paused", conceptPaused);
  $("#concept-pause").textContent = conceptPaused
    ? "Play animation ▶"
    : "Pause animation Ⅱ";
  $("#concept-pause").setAttribute(
    "aria-label",
    conceptPaused
      ? "Play temporal connection animation"
      : "Pause temporal connection animation",
  );
}
conceptState();
$("#concept-pause").addEventListener("click", () => {
  conceptPaused = !conceptPaused;
  conceptState();
});
let architecturePaused = reducedMotion;
const architecture = $(".architecture");
function architectureState() {
  $("#architecture-pause").hidden = reducedMotion;
  $("#architecture-motion-status").hidden = !reducedMotion;
  architecture.classList.toggle("motion-paused", architecturePaused);
  $("#architecture-pause").textContent = architecturePaused
    ? "Play flow ▶"
    : "Pause flow Ⅱ";
  $("#architecture-pause").setAttribute(
    "aria-label",
    architecturePaused
      ? "Play architecture flow animation"
      : "Pause architecture flow animation",
  );
}
architectureState();
$("#architecture-pause").addEventListener("click", () => {
  architecturePaused = !architecturePaused;
  architectureState();
});
for (let i = 0; i < 30; i++) {
  const block = document.createElement("i");
  block.style.setProperty("--i", i);
  block.setAttribute("aria-hidden", "true");
  $("#architecture-blocks").append(block);
}
const pairObserver = new IntersectionObserver(
  (entries) => {
    pairVisible = entries[0].isIntersecting;
    if (pairVisible) {
      alignPair(paired[0].currentTime);
      pairPlay();
    } else pairPause();
  },
  { threshold: 0.2 },
);
pairObserver.observe($(".live-demo"));
const animationObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) =>
      target.classList.toggle("offscreen", !isIntersecting),
    );
  },
  { threshold: 0.1 },
);
animationObserver.observe(concept);
animationObserver.observe($(".architecture"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) $$("video").forEach((v) => v.pause());
  else pairPlay();
});
$("#explainer").addEventListener("play", () => {
  pairPause();
  $$("video")
    .filter((v) => v !== $("#explainer") && !paired.includes(v))
    .forEach((v) => v.pause());
});
// The research film is the page's primary viewing experience. It starts only
// on request; native controls remain available when JavaScript is disabled.
const featureFilm = $("#explainer");
const featurePlay = $("#feature-play");
function updateFeatureDuration() {
  if (!Number.isFinite(featureFilm.duration)) return;
  const seconds = Math.round(featureFilm.duration);
  $("#feature-duration").textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
featureFilm.addEventListener("loadedmetadata", updateFeatureDuration);
featureFilm.addEventListener("durationchange", updateFeatureDuration);
featurePlay.hidden = false;
featurePlay.addEventListener("click", () => {
  featureFilm
    .play()
    .then(() => featureFilm.focus())
    .catch(() => {
      featurePlay.hidden = false;
    });
});
featureFilm.addEventListener("play", () => {
  featurePlay.hidden = true;
});
featureFilm.addEventListener("pause", pairPlay);
featureFilm.addEventListener("ended", () => {
  featurePlay.hidden = false;
  $("#feature-play-label").textContent = "Watch again";
  featurePlay.setAttribute("aria-label", "Replay the GeoV2V research film");
});
// Chapters are part of this page. Timing always comes from the promoted film.
const featureChapters = $("#film-chapters");
const featureChapterList = $("#feature-chapter-list");
let featureChapterRequested = false;
let featureChapterButtons = [];
let featureSeekVersion = 0;
function updateFeatureChapter() {
  let active = -1;
  featureChapterButtons.forEach((button, index) => {
    if (featureFilm.currentTime >= Number(button.dataset.time)) active = index;
  });
  featureChapterButtons.forEach((button, index) => {
    if (index === active) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
}
async function seekFeatureChapter(time) {
  const version = ++featureSeekVersion;
  const metadata = mediaMetadataReady(featureFilm);
  // Start inside the user's click event so mobile media policies allow playback.
  featureFilm.play().catch(() => {
    featurePlay.hidden = false;
  });
  if (!(await metadata) || version !== featureSeekVersion) return;
  featureFilm.currentTime = Math.max(
    0,
    Math.min(time, featureFilm.duration - 0.05),
  );
  updateFeatureChapter();
}
featureChapters.addEventListener("toggle", async () => {
  if (!featureChapters.open || featureChapterRequested) return;
  featureChapterRequested = true;
  $("#feature-chapter-status").textContent = "Loading chapters…";
  try {
    const response = await fetch("film/storyboard.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Chapter metadata unavailable");
    const storyboard = await response.json();
    if (!Array.isArray(storyboard.chapters) || !storyboard.chapters.length)
      throw new Error("No chapters");
    featureChapterList.replaceChildren();
    storyboard.chapters.forEach((chapter) => {
      if (!Number.isFinite(chapter.t) || typeof chapter.label !== "string")
        return;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.time = chapter.t;
      const timestamp = document.createElement("span");
      timestamp.className = "feature-chapter-time";
      timestamp.textContent = `${String(Math.floor(chapter.t / 60)).padStart(2, "0")}:${String(Math.floor(chapter.t % 60)).padStart(2, "0")}`;
      const label = document.createElement("span");
      label.textContent = chapter.label;
      button.append(timestamp, label);
      button.addEventListener("click", () => seekFeatureChapter(chapter.t));
      featureChapterList.append(button);
    });
    featureChapterButtons = [...featureChapterList.querySelectorAll("button")];
    updateFeatureChapter();
  } catch {
    featureChapterRequested = false;
    const status = $("#feature-chapter-status");
    if (status)
      status.textContent =
        "Chapters are unavailable. Use the video timeline or reopen this list to retry.";
  }
});
featureFilm.addEventListener("timeupdate", updateFeatureChapter);
const originalSupplement = $("#original-supplement");
const originalSupplementVideo = $("#original-supplement-video");
originalSupplement.addEventListener("toggle", () => {
  if (!originalSupplement.open) originalSupplementVideo.pause();
});
originalSupplementVideo.addEventListener("play", () => {
  $$("video")
    .filter((video) => video !== originalSupplementVideo)
    .forEach((video) => video.pause());
});
const resultItems = [
  {
    label: "Driving scenes",
    file: "waymo-overview",
    title: "More scenes. The same changing world.",
    description:
      "Two original scene pairs: generated views on the left and recorded Waymo videos on the right. This overview does not specify lateral-shift magnitudes.",
    source: "WAYMO · ORIGINAL SUPPLEMENTARY OVERVIEW",
  },
  {
    label: "Generative methods",
    file: "comparison-generation",
    title: "Same scene, three lateral offsets.",
    description:
      "Original labeled comparison: GeoV2V, StreetCrafter, FreeVS, and DiST-4D at 1, 2, and 4 m, with the recorded Waymo input at 0 m. All method labels and source framing are retained.",
    source: "WAYMO · OFF-RECORD VIEWS",
  },
  {
    label: "Reconstruction methods",
    file: "comparison-reconstruction",
    title: "When the camera leaves the recorded lane.",
    description:
      "GeoV2V compared with StreetGS, OmniRe, and EmerNeRF. The columns show 1, 2, and 4 m lateral offsets and the original 0 m input; no target-view ground truth is available for this real-world sequence.",
    source: "WAYMO · OFF-RECORD VIEWS",
  },
  {
    label: "Rain & optical effects",
    file: "rain-triptych",
    title: "Change the view. Preserve the rain.",
    description:
      "The original labeled triptych shows GeoV2V at left 2 m, the source input, and GeoV2V at right 2 m. Rain droplets and optical effects stay part of the observed video dynamics.",
    source: "PAPER SUPPLEMENTARY · LABELED TRIPTYCH",
  },
  {
    label: "Para4D results",
    file: "para4d-results",
    title: "Synchronized scenes, paired supervision.",
    description:
      "Original GeoV2V supplementary results on Para4D. CARLA provides synchronized parallel-camera observations for paired novel-view evaluation.",
    source: "PARA4D · SYNTHETIC SCENES",
  },
];
resultItems.forEach((item, index) => {
  const button = document.createElement("button");
  button.textContent = item.label;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", index === 0 ? "true" : "false");
  button.tabIndex = index === 0 ? 0 : -1;
  button.addEventListener("click", () => {
    selectTab(button);
    showResult(index, true);
  });
  $("#result-tabs").append(button);
});
function showResult(index, play = false) {
  const item = resultItems[index],
    v = $("#result-video");
  v.src = "assets/video/" + item.file + ".mp4";
  v.poster = "assets/video/" + item.file + "-poster.jpg";
  $("#result-title").textContent = item.title;
  $("#result-description").textContent = item.description;
  $("#result-source").textContent = item.source;
  if (play && !reducedMotion) v.play().catch(() => {});
}
showResult(0);
$("#result-video").preload = "none";
$$("[data-para]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-selected") === "true") return;
    selectTab(button);
    const view = button.dataset.para;
    const video = $("#para-video");
    video.pause();
    video.src = `assets/video/para4d-${view}.mp4`;
    video.poster = `assets/video/para4d-${view}-poster.jpg`;
    const descriptions = {
      lanes:
        "Parallel trajectories capture the same dynamic scene at the same time. These CARLA recordings provide paired source and target videos.",
      directions:
        "Five synchronized viewing directions, shown across three example CARLA scenes in the original supplementary video.",
      rigs: "Five viewing directions at each of seven lateral positions. Every camera observes the same evolving CARLA scene on a shared capture clock.",
    };
    video.setAttribute("aria-label", "Para4D: " + button.textContent);
    $("#para-caption").textContent = descriptions[view];
    if (!reducedMotion) video.play().catch(() => {});
  });
});
const real = [
  { name: "FreeVS", fid: [39.93, 47.35, 51.89], fvd: [335.32, 373.57, 445.36] },
  { name: "OmniRe", fid: [26.46, 34.59, 45.63], fvd: [223.29, 334.43, 601.84] },
  {
    name: "EmerNeRF",
    fid: [45.74, 55.25, 73.23],
    fvd: [346.9, 445.55, 661.26],
  },
  {
    name: "StreetGS",
    fid: [24.35, 30.52, 46.96],
    fvd: [212.56, 331.28, 552.19],
  },
  {
    name: "StreetCrafter",
    fid: [18.69, 22.56, 28.53],
    fvd: [217.3, 272.85, 369.64],
  },
  {
    name: "DiST-4D",
    fid: [22.47, 28.16, 38.13],
    fvd: [246.38, 369.76, 552.62],
  },
  { name: "GeoV2V", fid: [17.53, 23.59, 32.58], fvd: [159.0, 232.06, 328.69] },
];
const para = [
  {
    name: "FreeVS*",
    psnr: [16.35, 12.58, 12.32],
    ssim: [0.512, 0.418, 0.375],
    lpips: [0.568, 0.689, 0.702],
    fid: [118.72, 152.43, 198.25],
  },
  {
    name: "EmerNeRF",
    psnr: [22.56, 21.22, 19.1],
    ssim: [0.701, 0.695, 0.614],
    lpips: [0.232, 0.386, 0.502],
    fid: [35.56, 65.04, 83.29],
  },
  {
    name: "StreetGS",
    psnr: [24.34, 23.0, 19.85],
    ssim: [0.714, 0.696, 0.59],
    lpips: [0.172, 0.181, 0.291],
    fid: [27.75, 37.39, 89.67],
  },
  {
    name: "StreetCrafter",
    psnr: [19.35, 17.05, 16.65],
    ssim: [0.578, 0.527, 0.503],
    lpips: [0.379, 0.514, 0.601],
    fid: [46.02, 64.25, 96.02],
  },
  {
    name: "DiST-4D",
    psnr: [19.52, 16.96, 14.21],
    ssim: [0.602, 0.503, 0.459],
    lpips: [0.368, 0.622, 0.659],
    fid: [47.35, 74.65, 105.62],
  },
  {
    name: "GeoV2V",
    psnr: [25.18, 23.88, 21.31],
    ssim: [0.738, 0.697, 0.608],
    lpips: [0.04, 0.051, 0.08],
    fid: [17.53, 25.25, 41.17],
  },
];
const recorded = [
  {
    name: "FreeVS",
    annotation: "Bounding-box",
    psnr: [22.77, 21.78],
    ssim: [0.67, 0.596],
    lpips: [0.35, 0.362],
  },
  {
    name: "OmniRe",
    annotation: "Bounding-box",
    psnr: [24.1, 23.73],
    ssim: [0.708, 0.683],
    lpips: [0.252, 0.237],
  },
  {
    name: "EmerNeRF",
    annotation: "Bounding-box",
    psnr: [24.92, 23.91],
    ssim: [0.701, 0.698],
    lpips: [0.245, 0.304],
  },
  {
    name: "StreetGS",
    annotation: "Bounding-box",
    psnr: [24.37, 23.54],
    ssim: [0.714, 0.696],
    lpips: [0.239, 0.256],
  },
  {
    name: "StreetCrafter-V",
    annotation: "Bounding-box",
    psnr: [19.46, 18.92],
    ssim: [0.611, 0.597],
    lpips: [0.353, 0.353],
  },
  {
    name: "DiST-4D",
    annotation: "None",
    psnr: [18.52, 18.15],
    ssim: [0.566, 0.563],
    lpips: [0.378, 0.373],
  },
  {
    name: "GeoV2V",
    annotation: "None",
    psnr: [25.46, 23.42],
    ssim: [0.716, 0.692],
    lpips: [0.132, 0.149],
  },
];
const ablation = [
  { name: "full priors", psnr: 23.88, ssim: 0.697, lpips: 0.051 },
  { name: "w/o video", psnr: 23.28, ssim: 0.695, lpips: 0.052 },
  { name: "w/o geometry (dense)", psnr: 17.18, ssim: 0.504, lpips: 0.124 },
  { name: "w/o geometry (sparse)", psnr: 22.86, ssim: 0.668, lpips: 0.058 },
  { name: "w/o geometry (both)", psnr: 16.45, ssim: 0.49, lpips: 0.128 },
  { name: "w/o Para4D", psnr: 20.92, ssim: 0.593, lpips: 0.102 },
];
let metricSet = "real";
let laneOffsetIndex = 1,
  recordedSubsetIndex = 0;
const formatMetric = (key, value) =>
  value.toFixed(["lpips", "ssim"].includes(key) ? 3 : 2);
function updateMetrics() {
  const index = Number($("#metric-offset").value),
    metres = [1, 2, 4][index],
    subset = ["static", "dynamic"][index],
    rows =
      metricSet === "real" ? real : metricSet === "recorded" ? recorded : para,
    key = metricSet === "real" ? "fvd" : "lpips",
    max = Math.max(...rows.map((r) => r[key][index]));
  const chart = $("#metric-chart");
  chart.replaceChildren();
  [...rows]
    .sort((a, b) => a[key][index] - b[key][index])
    .forEach((row) => {
      const el = document.createElement("div");
      el.className = "bar-row" + (row.name === "GeoV2V" ? " ours" : "");
      const name = document.createElement("span");
      name.textContent = row.name;
      const track = document.createElement("div");
      track.className = "bar-track";
      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.width = (100 * row[key][index]) / max + "%";
      track.append(fill);
      const score = document.createElement("span");
      score.className = "bar-number";
      score.textContent = formatMetric(key, row[key][index]);
      el.append(name, track, score);
      chart.append(el);
    });
  const ours = rows.find((r) => r.name === "GeoV2V");
  $("#chart-name").textContent = key.toUpperCase() + " ↓";
  $("#metric-number").textContent = formatMetric(key, ours[key][index]);
  $("#metric-number-label").textContent =
    metricSet === "recorded"
      ? "GEOV2V · LPIPS · " + subset.toUpperCase() + " WAYMO"
      : "GEOV2V · " + key.toUpperCase() + " AT " + metres + " M";
  $("#metric-foot").textContent =
    metricSet === "real"
      ? "Paper Table 2 · off-record trajectories"
      : metricSet === "recorded"
        ? "Paper Table 1 · held-out recorded-camera views"
        : "Paper Table 3 · synchronized target-view ground truth";
  $("#metric-story-text").textContent =
    metricSet === "real"
      ? "Lowest FVD among the compared methods at every tested real-world lateral offset: 1, 2, and 4 metres."
      : metricSet === "recorded"
        ? "Lowest LPIPS among the compared methods in both static and dynamic Waymo scenes. Static PSNR and SSIM are also highest; EmerNeRF has higher dynamic PSNR and SSIM."
        : "Lowest LPIPS among the compared methods at all three offsets on Para4D, where synchronized target-view videos permit a paired comparison.";
  const columns =
    metricSet === "real"
      ? ["fid", "fvd"]
      : metricSet === "recorded"
        ? ["psnr", "ssim", "lpips"]
        : ["psnr", "ssim", "lpips", "fid"];
  const table = $("#metrics-table");
  const head = table.querySelector("thead"),
    body = table.querySelector("tbody");
  head.replaceChildren();
  body.replaceChildren();
  const hrow = document.createElement("tr");
  const hm = document.createElement("th");
  hm.textContent = "Method";
  hm.scope = "col";
  hrow.append(hm);
  if (metricSet === "recorded") {
    const annotation = document.createElement("th");
    annotation.scope = "col";
    annotation.textContent = "Annotation";
    hrow.append(annotation);
  }
  columns.forEach((k) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent =
      k.toUpperCase() + " " + (["psnr", "ssim"].includes(k) ? "↑" : "↓");
    hrow.append(th);
  });
  head.append(hrow);
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    if (row.name === "GeoV2V") tr.className = "ours";
    const td = document.createElement("td");
    td.textContent = row.name;
    tr.append(td);
    if (metricSet === "recorded") {
      const annotation = document.createElement("td");
      annotation.textContent = row.annotation;
      tr.append(annotation);
    }
    columns.forEach((k) => {
      const cell = document.createElement("td");
      cell.textContent = formatMetric(k, row[k][index]);
      const best = (["psnr", "ssim"].includes(k) ? Math.max : Math.min)(
        ...rows.map((r) => r[k][index]),
      );
      if (row[k][index] === best) {
        cell.className = "best";
        cell.setAttribute(
          "aria-label",
          cell.textContent + ", best reported score",
        );
      }
      tr.append(cell);
    });
    body.append(tr);
  });
  $("#table-caption").textContent =
    (metricSet === "recorded"
      ? "Waymo recorded-trajectory interpolation · " + subset + " scenes"
      : (metricSet === "real"
          ? "Real-world lane-shifting evaluation"
          : "Para4D paired novel-view evaluation") +
        " · " +
        metres +
        " m lateral shift") + " · best scores underlined";
  $("#metric-caveat").textContent =
    metricSet === "real"
      ? "Real-world lane shifts have no synchronized target-view ground truth. FID and FVD are distributional metrics. StreetCrafter has lower FID at 2 m and 4 m; GeoV2V has lower FVD at all three offsets."
      : metricSet === "recorded"
        ? "Odd-indexed frames provide training or conditioning; even-indexed frames on the same recorded trajectory are held out for testing. Table 1 reports Waymo static and dynamic scenes, with paired PSNR, SSIM and LPIPS. The original annotation labels and StreetCrafter-V variant are preserved."
        : "Para4D provides paired target-view ground truth. Scores are reproduced from Table 3, including the original FreeVS* row label. At 4 m, EmerNeRF has higher SSIM (0.614) than GeoV2V (0.608).";
}
function setMetricSelector() {
  const select = $("#metric-offset");
  select.replaceChildren();
  const labels =
    metricSet === "recorded"
      ? ["Static scenes", "Dynamic scenes"]
      : ["1 metre", "2 metres", "4 metres"];
  labels.forEach((text, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = text;
    select.append(option);
  });
  select.value =
    metricSet === "recorded" ? recordedSubsetIndex : laneOffsetIndex;
  $("#metric-selection-label").textContent =
    metricSet === "recorded" ? "Waymo scene subset" : "Lateral shift";
}
$$("[data-metrics]").forEach((b) =>
  b.addEventListener("click", () => {
    selectTab(b);
    metricSet = b.dataset.metrics;
    setMetricSelector();
    updateMetrics();
  }),
);
$("#metric-offset").addEventListener("change", () => {
  if (metricSet === "recorded")
    recordedSubsetIndex = Number($("#metric-offset").value);
  else laneOffsetIndex = Number($("#metric-offset").value);
  updateMetrics();
});
updateMetrics();
const ablationBody = $("#ablation-table tbody");
ablation.forEach((row) => {
  const tr = document.createElement("tr");
  if (row.name === "full priors") tr.className = "ours";
  const label = document.createElement("td");
  label.textContent = row.name;
  tr.append(label);
  ["psnr", "ssim", "lpips"].forEach((key) => {
    const cell = document.createElement("td");
    cell.textContent = formatMetric(key, row[key]);
    if (
      row[key] ===
      (["psnr", "ssim"].includes(key) ? Math.max : Math.min)(
        ...ablation.map((item) => item[key]),
      )
    ) {
      cell.className = "best";
      cell.setAttribute(
        "aria-label",
        cell.textContent + ", best reported score",
      );
    }
    tr.append(cell);
  });
  ablationBody.append(tr);
});
$$("[role=tablist]").forEach(bindTabKeyboard);
const dialog = $("#figure-dialog");
$$(".figure-open").forEach((button) =>
  button.addEventListener("click", () => {
    $("#figure-title").textContent = button.dataset.title;
    $("#figure-image").src = button.dataset.figure;
    $("#figure-image").alt = button.dataset.title;
    $("#figure-original").href = button.dataset.figure;
    dialog.showModal();
  }),
);
$("#figure-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  }
});
$("#copy-citation").addEventListener("click", async () => {
  const text = $("#bibtex").textContent;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    ok = document.execCommand("copy");
    area.remove();
  }
  $("#copy-status").textContent = ok
    ? "Citation copied to clipboard."
    : "Copy unavailable. Select and copy the BibTeX below.";
  $("#copy-citation").textContent = ok ? "Copied ✓" : "Select BibTeX below";
  setTimeout(() => {
    $("#copy-citation").textContent = "Copy BibTeX ⧉";
  }, 2400);
});

// Heavy media waits for interaction; off-screen playback pauses to save work.
const mediaObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) target.pause();
    });
  },
  { threshold: 0.05 },
);
$$("video")
  .filter((v) => !paired.includes(v))
  .forEach((v) => mediaObserver.observe(v));

// Figure 2 image-formation illustration. Actual video is unchanged source media.
(() => {
  const section = document.querySelector("#motivation");
  if (!section) return;
  const illustration = section.querySelector("#motivation-illustration");
  const video = section.querySelector("#motivation-video");
  const button = section.querySelector("#motivation-pause");
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = preference.matches;
  let paused = reduced;
  let visible = false;
  const update = () => {
    illustration.classList.toggle("motivation-is-paused", paused);
    const kind = reduced ? "example" : "illustration";
    button.textContent = paused ? `Play ${kind} ▶` : `Pause ${kind} Ⅱ`;
    button.setAttribute(
      "aria-label",
      `${paused ? "Play" : "Pause"} ${reduced ? "original source video; schematic remains static" : "image-formation illustration and source example"}`,
    );
    if (paused || !visible || document.hidden) video.pause();
    else
      video.play().catch((error) => {
        if (error.name !== "AbortError") {
          paused = true;
          update();
        }
      });
  };
  button.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      illustration.classList.toggle("motivation-is-offscreen", !visible);
      update();
    },
    { threshold: 0.18 },
  ).observe(illustration);
  preference.addEventListener("change", (event) => {
    reduced = event.matches;
    paused = true;
    update();
  });
  document.addEventListener("visibilitychange", update);
  update();
})();
