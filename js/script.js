/* ==========================================================================
   AlphaPhoenix Media — Main Script
   Handles:
   1. Loading local JSON data (with offline file:// fallback)
   2. Responsive desktop & iPhone navigation across all 7 sections
   3. Dynamic cinematic background switching (Carley Blue, Ferrari, Camaro)
   4. Interactive Storyboard panels, Video preview toggle, and live Voting
   ========================================================================== */

const STORAGE_KEY = "alphaphoenix_votes_v1";

/* Fallback copy of data/site-data.json so the site still works if opened
   directly via file:// without a local web server. */
const FALLBACK_DATA = {
  brand: {
    name: "AlphaPhoenix Media",
    tagline: "Cyberpunk Street Racing Interactive Showcase",
    subtitle:
      "Where nighttime urban speed meets futuristic design. Explore Carley Mitchell, rival supercars, storyboards, videos, and cast your vote."
  },
  character: {
    name: "Carley Mitchell",
    role: "Original Character — Central Protagonist",
    infoBlocks: [
      {
        title: "Identity & Role",
        text: "Carley Mitchell is the central character of AlphaPhoenix Media—a sharp, fearless strategist navigating the neon-lit street racing underground."
      },
      {
        title: "Signature Style & Energy",
        text: "Defined by electric neon blue accents and high-tech precision, Carley brings focus, composure, and futuristic edge to every midnight showdown."
      },
      {
        title: "Story Connection",
        text: "Caught at the center of the rivalry between precision engineering and raw muscle, Carley drives the narrative across the city bridge and downtown circuits."
      }
    ]
  },
  cars: [
    {
      id: "ferrari",
      name: "2011 Ferrari 458 Italia",
      theme: "Speed, Precision & Passion",
      accent: "red",
      model: "assets/models/ferrari-458.glb",
      image: "assets/images/ferrari-stager-render.png",
      imageAlt: "Interactive 3D model of the 2011 Ferrari 458 Italia",
      environment: "ferrari",
      environmentLabel: "Ferrari Neon Environment",
      placeholderLabel: "2011 Ferrari 458 Italia — Preview Placeholder (3D Model Slot Reserved)",
      details: [
        {
          title: "2011 Ferrari 458 Italia — Speed & Passion",
          text: "Mid-engine Italian supercar built for razor-sharp cornering, high-revving intensity, and aerodynamic dominance under neon streetlights."
        },
        {
          title: "Key Highlights",
          text: "V8 Naturally Aspirated • Lightweight Chassis • Signature Neon Red & Burgundy Aura"
        }
      ]
    },
    {
      id: "camaro",
      name: "2011 Chevrolet Camaro SS",
      theme: "Brute Strength & Power",
      accent: "yellow",
      model: "assets/models/yellow-camaro.glb",
      image: "assets/images/camaro-ferrari-stager-render.png",
      imageAlt: "Interactive 3D model of the 2011 Chevrolet Camaro SS",
      environment: "camaro",
      environmentLabel: "Camaro Neon Environment",
      placeholderLabel: "2011 Chevrolet Camaro SS — Preview Placeholder (3D Model Slot Reserved)",
      details: [
        {
          title: "2011 Chevrolet Camaro SS — Strength & Power",
          text: "Aggressive American muscle built for raw torque, straight-line acceleration, and unmistakable presence on the midnight asphalt."
        },
        {
          title: "Key Highlights",
          text: "6.2L V8 Muscle • Heavy Torque Launch • Signature Neon Yellow & Cyan Aura"
        }
      ]
    }
  ],
  storyboard: [
    {
      scene: "Panel 01",
      title: "Midnight City Opening",
      description:
        "Wide establishing shot of the rain-slicked urban skyline and glowing neon reflections along the downtown bridge."
    },
    {
      scene: "Panel 02",
      title: "Carley Mitchell Enters",
      description:
        "Close-up introduction of Carley Mitchell illuminated by electric blue neon signs before the race begins."
    },
    {
      scene: "Panel 03",
      title: "Ferrari 458 Italia Reveal",
      description:
        "Low-angle tracking shot showcasing the red Ferrari 458 Italia pulling up to the starting line."
    },
    {
      scene: "Panel 04",
      title: "Camaro SS Roll-In",
      description:
        "Engine roar and headlight flare as the 2011 Chevrolet Camaro SS locks into position beside its rival."
    },
    {
      scene: "Panel 05",
      title: "Bridge Showdown",
      description:
        "High-speed side-by-side sprint across the nighttime city bridge with streaking red, yellow, and cyan light trails."
    },
    {
      scene: "Panel 06",
      title: "Finish Line & Fan Vote",
      description:
        "Dramatic photo-finish freeze frame inviting viewers to inspect the rivals and vote for their winning machine."
    }
  ],
  videos: [
    {
      id: "teaser",
      title: "AlphaPhoenix Media — Concept Teaser",
      duration: "01:30",
      caption:
        "Placeholder preview for your main AlphaPhoenix Media video showcase. Replace with your MP4 file or YouTube embed when ready."
    },
    {
      id: "rivalry",
      title: "Speed vs. Power — Reference Clip",
      duration: "02:15",
      caption:
        "Reference slot for street-racing action footage and camera pacing inspiration from your Visual Design System."
    }
  ],
  votes: [
    {
      id: "ferrari",
      name: "2011 Ferrari 458 Italia",
      tagline: "Speed, Precision & Passion",
      accent: "red",
      count: 10
    },
    {
      id: "camaro",
      name: "2011 Chevrolet Camaro SS",
      tagline: "Brute Strength & Power",
      accent: "yellow",
      count: 7
    }
  ],
  inspiration: [
    {
      title: "Nighttime Urban Racing",
      tag: "Environment",
      text: "Inspired by wet city streets, illuminated bridges, and glowing skyline reflections that create a cinematic midnight atmosphere."
    },
    {
      title: "Cyberpunk Color Identity",
      tag: "Visual System",
      text: "Black grounds the interface while neon red and burgundy express racing passion, neon cyan/blue represents Carley, and neon yellow spotlights key actions."
    },
    {
      title: "Ferrari vs. Camaro Rivalry",
      tag: "Concept",
      text: "Contrasting European precision (2011 Ferrari 458 Italia) against American muscle (2011 Chevrolet Camaro SS) gives every page energy and tension."
    }
  ]
};

const VALID_SECTIONS = [
  "home",
  "characters",
  "cars",
  "storyboard",
  "videos",
  "votes",
  "inspiration"
];

const HOME_SLIDES = [
  { theme: "default", label: "Nighttime Urban Grid" },
  { theme: "ferrari", label: "Ferrari Neon Arena" },
  { theme: "camaro", label: "Camaro Neon Arena" },
  { theme: "carley", label: "Neon Blue City" }
];

let siteData = FALLBACK_DATA;
let activeCarEnvironment = "ferrari";
let activeVideoIndex = 0;
let isVideoPlaying = false;
let currentVotes = [];
let homeSlideIndex = 0;
let homeSlideshowTimer = null;

/* --------------------------------------------------------------------------
   Startup
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  siteData = await loadSiteData();

  renderHome(siteData.brand);
  renderCharacters(siteData.character);
  renderCars(siteData.cars);
  renderStoryboard(siteData.storyboard);
  renderVideos(siteData.videos);
  initVotes(siteData.votes);
  renderInspiration(siteData.inspiration);

  setupNavigation();
  setupCarEnvironmentControls();
  setupModelViewerControls();
  setupVideoControls();

  // Open the section matching the URL hash (default to Home)
  const initialHash = window.location.hash.replace("#", "").toLowerCase();
  const startSection = VALID_SECTIONS.includes(initialHash) ? initialHash : "home";
  showSection(startSection, false);
});

async function loadSiteData() {
  try {
    const response = await fetch("data/site-data.json");
    if (!response.ok) {
      throw new Error("Could not load local JSON file");
    }
    return await response.json();
  } catch (error) {
    // Expected when opened directly from disk (file://); cleanly use fallback
    return FALLBACK_DATA;
  }
}

/* --------------------------------------------------------------------------
   Navigation & Changing Cinematic Backgrounds
   -------------------------------------------------------------------------- */
function setupNavigation() {
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  const sectionTriggers = document.querySelectorAll("[data-section-link]");

  // Mobile menu open/close button
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Switch sections when clicking any nav link or CTA button
  sectionTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const targetId = trigger.getAttribute("data-section-link");
      if (!VALID_SECTIONS.includes(targetId)) return;

      event.preventDefault();
      showSection(targetId, true);

      // Close mobile menu after selecting a link on iPhone
      mainNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Support browser Back and Forward buttons
  window.addEventListener("hashchange", () => {
    const hashSection = window.location.hash.replace("#", "").toLowerCase();
    if (VALID_SECTIONS.includes(hashSection)) {
      showSection(hashSection, false);
    }
  });
}

function showSection(sectionId, updateHash) {
  const sections = document.querySelectorAll(".page-section");
  const navLinks = document.querySelectorAll(".nav-link");

  sections.forEach((section) => {
    const isTarget = section.id === sectionId;
    section.hidden = !isTarget;
    section.classList.toggle("is-active", isTarget);
  });

  navLinks.forEach((link) => {
    const isTarget = link.getAttribute("data-section-link") === sectionId;
    link.classList.toggle("is-active", isTarget);
    if (isTarget) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (updateHash && window.location.hash !== `#${sectionId}`) {
    history.pushState(null, "", `#${sectionId}`);
  }

  updateBackgroundTheme(sectionId);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateBackgroundTheme(sectionId) {
  if (sectionId === "home") {
    applyHomeSlide(homeSlideIndex);
    startHomeSlideshow();
    return;
  }

  stopHomeSlideshow();

  if (sectionId === "characters") {
    document.body.dataset.theme = "carley";
  } else if (sectionId === "cars") {
    document.body.dataset.theme = activeCarEnvironment;
  } else {
    document.body.dataset.theme = "default";
  }
}

/* --------------------------------------------------------------------------
   Homepage Dynamic Neon Background Slideshow (auto-cycles every 8 seconds)
   -------------------------------------------------------------------------- */
function applyHomeSlide(index) {
  homeSlideIndex = index % HOME_SLIDES.length;
  const current = HOME_SLIDES[homeSlideIndex];
  document.body.dataset.theme = current.theme;
}

function startHomeSlideshow() {
  stopHomeSlideshow();
  homeSlideshowTimer = window.setInterval(() => {
    applyHomeSlide(homeSlideIndex + 1);
  }, 8000);
}

function stopHomeSlideshow() {
  if (homeSlideshowTimer !== null) {
    window.clearInterval(homeSlideshowTimer);
    homeSlideshowTimer = null;
  }
}

/* --------------------------------------------------------------------------
   1. Home Renderer
   -------------------------------------------------------------------------- */
function renderHome(brand) {
  document.getElementById("home-tagline").textContent = brand.tagline;
  document.getElementById("home-subtitle").textContent = brand.subtitle;
}

/* --------------------------------------------------------------------------
   2. Characters Renderer (Updates Carley Mitchell's Dedicated Spot)
   -------------------------------------------------------------------------- */
function renderCharacters(character) {
  const nameEl = document.getElementById("character-name");
  const roleEl = document.getElementById("character-role");
  if (nameEl) nameEl.textContent = character.name;
  if (roleEl) roleEl.textContent = character.role;

  // Hydrate the 3 dedicated stacked info bars in place
  const infoCards = document.querySelectorAll("#character-info-stack .info-bar");
  character.infoBlocks.forEach((block, index) => {
    const card = infoCards[index];
    if (!card) return;
    const heading = card.querySelector("h2");
    const text = card.querySelector("p");
    if (heading) heading.textContent = block.title;
    if (text) text.textContent = block.text;
  });
}

/* --------------------------------------------------------------------------
   3. Cars Renderer (Updates Ferrari & Camaro in Their Assigned Spots)
   -------------------------------------------------------------------------- */
function renderCars(cars) {
  cars.forEach((car) => {
    const row = document.querySelector(`#cars-stack .car-row[data-car-id="${car.id}"]`);
    if (!row) return;

    const viewerEl = row.querySelector("model-viewer");
    if (viewerEl && car.model) {
      if (viewerEl.getAttribute("src") !== car.model) {
        viewerEl.setAttribute("src", car.model);
      }
      if (car.image) {
        viewerEl.setAttribute("poster", car.image);
      }
      viewerEl.setAttribute("alt", car.imageAlt || car.name);
    }

    const detailBoxes = row.querySelectorAll(".car-info-box");
    car.details.forEach((detail, index) => {
      const box = detailBoxes[index];
      if (!box) return;
      const title = box.querySelector("h2");
      const text = box.querySelector("p");
      if (title) title.textContent = detail.title;
      if (text) text.textContent = detail.text;
    });
  });
}

function setupCarEnvironmentControls() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-car-env]");
    if (!button) return;

    const env = button.getAttribute("data-car-env");
    if (env !== "ferrari" && env !== "camaro") return;

    activeCarEnvironment = env;
    updateBackgroundTheme("cars");

    // Highlight active top switcher button
    document.querySelectorAll(".env-switcher [data-car-env]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-car-env") === env);
    });
  });
}

/* Interactive 3D Rotation Controls (Carley Mitchell, Ferrari & Camaro):
   - Clicking or interacting with a model starts slow automatic rotation
   - Left-side Play/Pause button toggles automatic rotation at any time
   - When paused, visitors can freely drag 360° (front, sides, back, top) and zoom
   - Clicking Play resumes slow rotation from the current viewing angle */
function setupModelViewerControls() {
  const toggleButtons = document.querySelectorAll("[data-rotate-toggle]");

  toggleButtons.forEach((button) => {
    const viewerId = button.getAttribute("data-rotate-toggle");
    const viewer = document.getElementById(viewerId);
    if (!viewer) return;

    const iconEl = button.querySelector(".rotate-btn-icon");
    const textEl = button.querySelector(".rotate-btn-text");

    let isRotating = false;
    let isManuallyPaused = false;

    function updateToggleUI() {
      button.classList.toggle("is-playing", isRotating);
      button.setAttribute("aria-pressed", String(isRotating));
      if (iconEl) iconEl.textContent = isRotating ? "❚❚" : "▶";
      if (textEl) textEl.textContent = isRotating ? "Pause" : "Play";
    }

    function startRotation(delayMs) {
      isRotating = true;
      isManuallyPaused = false;
      viewer.setAttribute("auto-rotate-delay", String(delayMs));
      viewer.setAttribute("auto-rotate", "");
      if ("autoRotateDelay" in viewer) viewer.autoRotateDelay = delayMs;
      if ("autoRotate" in viewer) viewer.autoRotate = true;
      updateToggleUI();
    }

    function pauseRotation() {
      isRotating = false;
      isManuallyPaused = true;
      viewer.removeAttribute("auto-rotate");
      if ("autoRotate" in viewer) viewer.autoRotate = false;
      updateToggleUI();
    }

    // Play / Pause button on the left side of each 3D viewer
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      if (isRotating) {
        pauseRotation();
      } else {
        // Resume immediately from the current viewing angle
        startRotation(0);
      }
    });

    // Clicking or interacting with the car starts slow automatic rotation
    // (unless the visitor explicitly clicked Pause)
    viewer.addEventListener("pointerdown", () => {
      if (isManuallyPaused) return;
      if (!isRotating) {
        startRotation(400);
      } else {
        // Keep a smooth brief delay after manual drag releases
        viewer.setAttribute("auto-rotate-delay", "400");
        if ("autoRotateDelay" in viewer) viewer.autoRotateDelay = 400;
      }
    });

    updateToggleUI();
  });
}

/* --------------------------------------------------------------------------
   4. Storyboard Renderer (6-Panel 3x2 Interactive Grid)
   -------------------------------------------------------------------------- */
function renderStoryboard(panels) {
  const grid = document.getElementById("storyboard-grid");
  grid.innerHTML = "";

  panels.forEach((panel, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `storyboard-panel ${index === 0 ? "is-selected" : ""}`;

    const sceneNum = document.createElement("span");
    sceneNum.className = "panel-number";
    sceneNum.textContent = panel.scene;

    const title = document.createElement("span");
    title.className = "panel-title";
    title.textContent = panel.title;

    const hint = document.createElement("span");
    hint.className = "panel-hint";
    hint.textContent = "Placeholder Frame • Tap for notes";

    button.appendChild(sceneNum);
    button.appendChild(title);
    button.appendChild(hint);

    button.addEventListener("click", () => {
      document.querySelectorAll(".storyboard-panel").forEach((el) => {
        el.classList.remove("is-selected");
      });
      button.classList.add("is-selected");
      updateStoryboardDetail(panel);
    });

    grid.appendChild(button);
  });

  if (panels.length > 0) {
    updateStoryboardDetail(panels[0]);
  }
}

function updateStoryboardDetail(panel) {
  document.getElementById("sb-detail-scene").textContent = panel.scene;
  document.getElementById("sb-detail-title").textContent = panel.title;
  document.getElementById("sb-detail-desc").textContent = panel.description;
}

/* --------------------------------------------------------------------------
   5. Videos Renderer & Placeholder Player Controls
   -------------------------------------------------------------------------- */
function renderVideos(videos) {
  const selector = document.getElementById("video-selector");
  selector.innerHTML = "";

  videos.forEach((video, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn btn-small ${index === 0 ? "btn-yellow" : "btn-outline"}`;
    btn.textContent = `${video.title} (${video.duration})`;

    btn.addEventListener("click", () => {
      activeVideoIndex = index;
      isVideoPlaying = false;
      updateVideoUI(videos);
    });

    selector.appendChild(btn);
  });

  updateVideoUI(videos);
}

function setupVideoControls() {
  const playBtn = document.getElementById("video-play-btn");
  playBtn.addEventListener("click", () => {
    isVideoPlaying = !isVideoPlaying;
    updateVideoUI(siteData.videos);
  });
}

function updateVideoUI(videos) {
  const current = videos[activeVideoIndex];
  if (!current) return;

  const frame = document.getElementById("video-player-frame");
  const statusText = document.getElementById("video-status-text");
  const playBtn = document.getElementById("video-play-btn");

  document.getElementById("video-title").textContent = current.title;
  document.getElementById("video-caption").textContent = current.caption;

  frame.classList.toggle("is-playing", isVideoPlaying);
  playBtn.setAttribute("aria-label", isVideoPlaying ? "Pause video preview" : "Play video preview");
  statusText.textContent = isVideoPlaying
    ? `Playing Placeholder Preview: ${current.title} (${current.duration})`
    : `Paused — Click Play to Preview (${current.duration})`;

  const selectorButtons = document.querySelectorAll("#video-selector .btn");
  selectorButtons.forEach((btn, idx) => {
    btn.classList.toggle("btn-yellow", idx === activeVideoIndex);
    btn.classList.toggle("btn-outline", idx !== activeVideoIndex);
  });
}

/* --------------------------------------------------------------------------
   6. Votes Renderer & Interactive Tally System (with localStorage)
   -------------------------------------------------------------------------- */
function initVotes(defaultVotes) {
  currentVotes = loadSavedVotes(defaultVotes);
  renderVotes();

  const resetBtn = document.getElementById("reset-votes-btn");
  resetBtn.addEventListener("click", () => {
    currentVotes = defaultVotes.map((item) => ({ ...item }));
    saveVotes(currentVotes);
    renderVotes();
    document.getElementById("votes-feedback").textContent = "Vote tallies reset to default values.";
  });
}

function loadSavedVotes(defaultVotes) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultVotes.map((item) => ({ ...item }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === defaultVotes.length) {
      return parsed;
    }
  } catch (error) {
    // Ignore storage access errors and use defaults
  }
  return defaultVotes.map((item) => ({ ...item }));
}

function saveVotes(votes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(votes));
  } catch (error) {
    // Ignore storage write errors in restricted browsing modes
  }
}

/* Formats numeric counts into grouped tally marks matching the hand-drawn sketch */
function formatTallies(count) {
  const capped = Math.min(count, 25);
  const fullGroups = Math.floor(capped / 5);
  const remainder = capped % 5;
  const parts = [];

  for (let i = 0; i < fullGroups; i += 1) {
    parts.push("||||/");
  }
  if (remainder > 0) {
    parts.push("|".repeat(remainder));
  }
  if (count > 25) {
    parts.push(`+${count - 25}`);
  }
  return parts.length > 0 ? parts.join("  ") : "No votes yet";
}

function renderVotes() {
  const list = document.getElementById("votes-list");
  list.innerHTML = "";

  const totalVotes = currentVotes.reduce((sum, item) => sum + item.count, 0);

  currentVotes.forEach((option, index) => {
    const percent = totalVotes > 0 ? Math.round((option.count / totalVotes) * 100) : 0;

    const row = document.createElement("article");
    row.className = `vote-row accent-${option.accent}`;

    // Left square box (from sketch)
    const square = document.createElement("div");
    square.className = "vote-square";
    square.textContent = option.id === "ferrari" ? "458" : "SS";

    // Middle tally & progress bar
    const body = document.createElement("div");
    body.className = "vote-body";

    const headerLine = document.createElement("div");
    headerLine.className = "vote-header-line";

    const name = document.createElement("h2");
    name.textContent = option.name;

    const stats = document.createElement("span");
    stats.className = "vote-stats";
    stats.textContent = `${option.count} votes (${percent}%)`;

    headerLine.appendChild(name);
    headerLine.appendChild(stats);

    const tally = document.createElement("div");
    tally.className = "tally-display";
    tally.setAttribute("aria-label", `${option.count} tally marks`);
    tally.textContent = formatTallies(option.count);

    const track = document.createElement("div");
    track.className = "vote-bar-track";

    const fill = document.createElement("div");
    fill.className = "vote-bar-fill";
    fill.style.width = `${percent}%`;
    track.appendChild(fill);

    body.appendChild(headerLine);
    body.appendChild(tally);
    body.appendChild(track);

    // Right neon yellow Vote button
    const voteBtn = document.createElement("button");
    voteBtn.type = "button";
    voteBtn.className = "btn btn-yellow";
    voteBtn.textContent = "Vote";
    voteBtn.addEventListener("click", () => {
      currentVotes[index].count += 1;
      saveVotes(currentVotes);
      renderVotes();
      document.getElementById("votes-feedback").textContent =
        `Vote counted for ${option.name}!`;
    });

    row.appendChild(square);
    row.appendChild(body);
    row.appendChild(voteBtn);
    list.appendChild(row);
  });
}

/* --------------------------------------------------------------------------
   7. Inspiration Renderer
   -------------------------------------------------------------------------- */
function renderInspiration(items) {
  const grid = document.getElementById("inspiration-grid");
  grid.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "inspiration-card";

    const placeholder = document.createElement("div");
    placeholder.className = "placeholder-box inspiration-placeholder";

    const pContent = document.createElement("div");
    pContent.className = "placeholder-content";

    const tag = document.createElement("span");
    tag.className = "placeholder-tag tag-blue";
    tag.textContent = item.tag;

    const caption = document.createElement("span");
    caption.className = "placeholder-caption";
    caption.textContent = "Visual Reference Placeholder";

    pContent.appendChild(tag);
    pContent.appendChild(caption);
    placeholder.appendChild(pContent);

    const heading = document.createElement("h2");
    heading.textContent = item.title;

    const text = document.createElement("p");
    text.textContent = item.text;

    card.appendChild(placeholder);
    card.appendChild(heading);
    card.appendChild(text);
    grid.appendChild(card);
  });
}
