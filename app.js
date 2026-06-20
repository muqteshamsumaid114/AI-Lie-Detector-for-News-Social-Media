/* ==========================================================================
   AI LIE DETECTOR - APPLICATION CODE
   ========================================================================== */

// --- Default Mock Data Sources ---
let DEFAULT_RUMORS = [
  {
    id: "r1",
    title: "AI-Generated Image of Pope Francis in White Puffer Jacket",
    desc: "A viral photograph showing Pope Francis wearing a stylish oversized white puffer jacket was circulated widely on Twitter and Reddit, claiming to be a real paparazzi capture.",
    verdict: "fabricated",
    category: "tech",
    source: "Reuters Fact Check",
    date: "14 hours ago"
  },
  {
    id: "r2",
    title: "Scientists Discovered Gravity-Free Zones in the Swiss Alps",
    desc: "A video claiming that a localized gravity anomaly allows tourists to float in specific mountain passes in Switzerland gained millions of views on TikTok.",
    verdict: "fabricated",
    category: "climate",
    source: "Snopes",
    date: "1 day ago"
  },
  {
    id: "r3",
    title: "Eating Raw Garlic Cures COVID-19 Within 24 Hours",
    desc: "A text chain letter claiming that consuming boiled garlic water is an ancient Chinese cure that has been clinically proven to eradicate viral infections overnight.",
    verdict: "fabricated",
    category: "health",
    source: "World Health Organization",
    date: "3 days ago"
  },
  {
    id: "r4",
    title: "Mars Will Appear as Large as the Full Moon in the Sky Tonight",
    desc: "An annual chain email claiming that Mars and Earth are in a historic close orbital alignment, making Mars visible to the naked eye at the size of a full moon.",
    verdict: "misleading",
    category: "climate",
    source: "NASA JPL",
    date: "4 days ago"
  },
  {
    id: "r5",
    title: "Government Mandating Microchips in All Household Smart Meters",
    desc: "Social media posts claiming that new utility smart meters contain espionage hardware to log private household conversations under the guise of energy monitoring.",
    verdict: "fabricated",
    category: "politics",
    source: "PolitiFact",
    date: "1 week ago"
  },
  {
    id: "r6",
    title: "Study Shows Extreme Sleep Deprivation Enhances Cognitive Performance",
    desc: "A misleading graphic misrepresenting a scientific study on acute sleep pressure to claim that sleeping less than 4 hours a night makes you smarter.",
    verdict: "misleading",
    category: "health",
    source: "Science Alert",
    date: "1 week ago"
  }
];

const STARTING_SOCIAL_POSTS = [
  {
    id: "p1",
    author: "Elena Rostova",
    handle: "@elena_tech_trends",
    avatar: "ER",
    network: "twitter",
    content: "BREAKING: NASA engineers just confirmed they received a coherent radio signal from a star system 12 light-years away. They are keeping it quiet, but my source says it contains a sequence of prime numbers! 👽📻 #FirstContact #NASA",
    likes: "14.2K",
    retweets: "3.4K",
    scanned: false,
    verdict: "fabricated",
    score: 12,
    notes: "No such confirmation has been made by NASA. The rumor stems from a misinterpretation of a standard set of calibration test data from the SETI institute released last month."
  },
  {
    id: "p2",
    author: "Dr. Marcus Vance",
    handle: "@marcus_vance_sci",
    avatar: "MV",
    network: "reddit",
    content: "A new double-blind study published in the Lancet indicates that global temperature increases over the last 15 years are directly correlated with shifts in urban concrete heat absorption rather than general atmospheric trends. Check the data.",
    likes: "894",
    retweets: "125",
    scanned: false,
    verdict: "misleading",
    score: 44,
    notes: "The user is cherry-picking data. The Lancet article cited actually confirms that while urban heat islands exacerbate regional temperatures, atmospheric greenhouse gases remain the primary driver of global heating."
  },
  {
    id: "p3",
    author: "Global Finance Sentinel",
    handle: "@finance_sentinel",
    avatar: "GF",
    network: "facebook",
    content: "ALERT: Major central banks are preparing to freeze private digital assets next Friday to test a new global digital currency protocol. Advised to withdraw cash immediately.",
    likes: "22.5K",
    retweets: "9.1K",
    scanned: false,
    verdict: "fabricated",
    score: 8,
    notes: "This claim is entirely fabricated and spreads panic. No central bank has scheduled asset freezes or advised cash withdrawals. The referenced central bank digital currency (CBDC) trials are sandbox-only."
  },
  {
    id: "p4",
    author: "NASA Climate Watch",
    handle: "@nasaclimate",
    avatar: "NC",
    network: "twitter",
    content: "Satellite data confirms Greenland ice sheet loss reached 270 billion tons per year average over the last two decades. The rate of loss has accelerated, tracking worst-case projections.",
    likes: "45.1K",
    retweets: "18.3K",
    scanned: false,
    verdict: "verified",
    score: 96,
    notes: "Verified by multiple space agencies and peer-reviewed journals. Greenland ice mass balance studies are backed by GRACE satellite telemetry."
  }
];

const NEW_STREAM_POSTS = [
  {
    id: "p_new_1",
    author: "Sarah Jenkins",
    handle: "@sarah_j_eco",
    avatar: "SJ",
    network: "twitter",
    content: "Unbelievable! A volcano in Antarctica has been erupting gold dust worth millions of dollars every day. Supposedly, it's venting micro-crystals of pure 24-karat gold into the atmosphere. 🌋💰",
    likes: "5.6K",
    retweets: "820",
    scanned: false,
    verdict: "fabricated",
    score: 18,
    notes: "While Mount Erebus in Antarctica does emit trace amounts of gold (estimated at 80 grams per day, worth about $6,000), it is in the form of microscopic particles mixed with volcanic gas, not valuable gold dust showers."
  },
  {
    id: "p_new_2",
    author: "Health & Truth",
    handle: "@health_truth_daily",
    avatar: "HT",
    network: "facebook",
    content: "Drinking warm lemon water first thing in the morning completely alters your blood pH, making it alkaline and rendering cancer cells unable to survive. Share to save a life!",
    likes: "34.1K",
    retweets: "22.0K",
    scanned: false,
    verdict: "fabricated",
    score: 5,
    notes: "Human blood pH is strictly regulated by the kidneys and lungs (usually between 7.35 and 7.45). Diet and lemon water cannot change blood pH levels, nor does it cure cancer."
  }
];

// --- Application State ---
let state = {
  activeView: "dashboard",
  scansHistory: [],
  socialPosts: [],
  selectedModel: "sentinel",
  sensitivity: 75,
  flaggedKeywords: "alien, zombie, flat earth, gravity-free, miracle cure, gold dust, pH cure, bank freeze",
  feedBlockedBots: 342,
  visiblePostsCount: 4,
  feedFilters: {
    twitter: true,
    reddit: true,
    facebook: true
  }
};

// --- Initialization ---
document.addEventListener("DOMContentLoaded", async () => {
  initDate();
  await loadStateFromBackend();
  initRouting();
  initDashboard();
  initScanner();
  initSocialFeed();
  initExplorer();
  initSettings();
});

// Update Header date
function initDate() {
  const dateBadge = document.getElementById("current-date-badge");
  if (dateBadge) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    dateBadge.textContent = new Date().toLocaleDateString('en-US', options);
  }
}

// --- Local Storage Management ---
function saveStateToLocalStorage() {
  localStorage.setItem("verity_state", JSON.stringify({
    activeView: state.activeView,
    feedFilters: state.feedFilters,
    visiblePostsCount: state.visiblePostsCount
  }));
}

async function loadStateFromBackend() {
  try {
    const statusRes = await fetch("/api/status");
    if (!statusRes.ok) throw new Error("Backend offline");
    const statusData = await statusRes.json();
    updateGroqStatus(statusData.api_key_configured);

    const settingsRes = await fetch("/api/settings");
    const settings = await settingsRes.json();
    state.selectedModel = settings.selectedModel;
    state.sensitivity = settings.sensitivity;
    state.flaggedKeywords = settings.flaggedKeywords;
    state.feedBlockedBots = settings.feedBlockedBots;

    const scansRes = await fetch("/api/scans");
    state.scansHistory = await scansRes.json();

    const postsRes = await fetch("/api/posts");
    state.socialPosts = await postsRes.json();

    const rumorsRes = await fetch("/api/rumors");
    const rumorsData = await rumorsRes.json();
    if (rumorsData && rumorsData.length > 0) {
      DEFAULT_RUMORS = rumorsData;
    }
    
    // Load local storage view preferences
    const stored = localStorage.getItem("verity_state");
    if (stored) {
      const parsed = JSON.parse(stored);
      state.activeView = parsed.activeView || state.activeView;
      state.feedFilters = parsed.feedFilters || state.feedFilters;
      state.visiblePostsCount = parsed.visiblePostsCount || state.visiblePostsCount;
    }
  } catch (e) {
    console.warn("Backend offline or error. Using local storage fallback.", e);
    loadStateFromLocalStorage();
    updateGroqStatus(false, true); // offline
  }
}

function updateGroqStatus(configured, offline = false) {
  const modelDot = document.querySelector(".model-dot");
  const modelText = document.getElementById("header-model-name");
  const systemStatusText = document.querySelector(".status-text");
  
  if (offline) {
    if (modelDot) modelDot.style.background = "#ff0844";
    if (modelText) modelText.textContent = "Local Offline Fallback";
    if (systemStatusText) systemStatusText.textContent = "Backend offline - running locally";
    return;
  }
  
  if (configured) {
    if (modelDot) modelDot.style.background = "#00f5a0";
    if (modelText) modelText.textContent = "Groq Llama-3 (Active)";
    if (systemStatusText) systemStatusText.textContent = "All AI nodes operational (Groq Active)";
  } else {
    if (modelDot) modelDot.style.background = "#f7971e";
    if (modelText) modelText.textContent = "Local Fallback (Active)";
    if (systemStatusText) systemStatusText.textContent = "Running in Fallback (No Groq API Key)";
  }
}

function loadStateFromLocalStorage() {
  const stored = localStorage.getItem("verity_state");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      state = { ...state, ...parsed };
    } catch (e) {
      console.error("Failed to parse LocalStorage state, resetting...", e);
    }
  } else {
    state.scansHistory = [
      {
        id: "h1",
        text: "NASA receives prime number signal from 12 light-years away",
        score: 12,
        verdict: "FABRICATED",
        time: "10 mins ago"
      },
      {
        id: "h2",
        text: "Greenland ice sheet loses average 270 billion tons per year",
        score: 96,
        verdict: "VERIFIED TRUE",
        time: "1 hour ago"
      },
      {
        id: "h3",
        text: "Mars orbits so close to Earth it looks like a second Moon",
        score: 44,
        verdict: "MISLEADING",
        time: "3 hours ago"
      }
    ];
    state.socialPosts = [...STARTING_SOCIAL_POSTS];
    state.visiblePostsCount = 4;
    saveStateToLocalStorage();
  }
}

// --- Routing / View Swapper ---
function initRouting() {
  const menuItems = document.querySelectorAll(".menu-item");
  const viewPanels = document.querySelectorAll(".view-panel");

  menuItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const targetView = item.getAttribute("data-view");
      
      // Update menu state
      menuItems.forEach(mi => mi.classList.remove("active"));
      item.classList.add("active");

      // Switch panels
      viewPanels.forEach(panel => {
        panel.classList.remove("active-view");
        if (panel.getAttribute("id") === `view-${targetView}`) {
          panel.classList.add("active-view");
        }
      });

      state.activeView = targetView;
      saveStateToLocalStorage();

      // Trigger redraws if necessary
      if (targetView === "dashboard") {
        updateDashboardHistory();
        updateDashboardStats();
      }
    });
  });
}

// --- Dashboard Logic ---
function initDashboard() {
  updateDashboardStats();
  updateDashboardHistory();

  // Clear History
  const clearBtn = document.getElementById("btn-clear-history-dashboard");
  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      try {
        await fetch("/api/scans", { method: "DELETE" });
      } catch (e) {
        console.error("Failed to clear scans on backend:", e);
      }
      state.scansHistory = [];
      saveStateToLocalStorage();
      updateDashboardHistory();
      updateDashboardStats();
    });
  }

  // Quick lookup search handler
  const quickInput = document.getElementById("quick-search-input");
  if (quickInput) {
    quickInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && quickInput.value.trim() !== "") {
        const text = quickInput.value.trim();
        quickInput.value = "";
        
        // Switch to scanner view
        const scannerNav = document.querySelector('[data-view="scanner"]');
        if (scannerNav) scannerNav.click();

        // Put text into scanner input
        const scannerInput = document.getElementById("scanner-text-input");
        const textTab = document.querySelector('[data-tab="text"]');
        if (textTab) textTab.click();
        if (scannerInput) {
          scannerInput.value = text;
          // Auto trigger scan
          document.getElementById("btn-run-scan").click();
        }
      }
    });
  }
}

function updateDashboardStats() {
  const totalScansEl = document.getElementById("stat-total-scans");
  const accuracyRateEl = document.getElementById("stat-accuracy-rate");
  const flaggedCountEl = document.getElementById("stat-flagged-count");
  const healthIndexEl = document.getElementById("stat-health-index");

  // Calculations
  const baseCount = 1840; // Simulated historic base
  const activeScans = state.scansHistory.length;
  const totalScansVal = baseCount + activeScans;

  // Accurately calculate stats based on history
  let baseFlagged = 432;
  state.scansHistory.forEach(item => {
    if (item.verdict === "FABRICATED" || item.verdict === "MISLEADING") {
      baseFlagged++;
    }
  });

  // Calculate truth rate average
  let baseTruthAccum = 1840 * 0.76;
  state.scansHistory.forEach(item => {
    baseTruthAccum += (item.score / 100);
  });
  const avgTruthRateVal = ((baseTruthAccum / totalScansVal) * 100).toFixed(1);

  if (totalScansEl) totalScansEl.textContent = totalScansVal.toLocaleString();
  if (accuracyRateEl) accuracyRateEl.textContent = `${avgTruthRateVal}%`;
  if (flaggedCountEl) flaggedCountEl.textContent = baseFlagged.toLocaleString();
  
  // Dynamic Source Health Score based on amount of fake news flagged
  const healthVal = Math.max(50, (92.5 - (baseFlagged / 60))).toFixed(1);
  if (healthIndexEl) healthIndexEl.textContent = `${healthVal}/100`;
}

function updateDashboardHistory() {
  const container = document.getElementById("dashboard-history-list");
  if (!container) return;

  if (state.scansHistory.length === 0) {
    container.innerHTML = `
      <div class="history-empty-state">
        <p>No recent scans. Analyze a claim to start.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  state.scansHistory.forEach(item => {
    let badgeClass = "badge-green";
    if (item.score < 35) badgeClass = "badge-red";
    else if (item.score < 70) badgeClass = "badge-amber";

    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="history-info">
        <span class="history-text" title="${item.text}">${item.text}</span>
        <span class="history-meta">${item.time} &bull; Score: ${item.score}%</span>
      </div>
      <span class="history-status-badge ${badgeClass}">${item.verdict}</span>
    `;
    container.appendChild(div);
  });
}

// --- Claim Scanner View Logic ---
function initScanner() {
  // Input Tabs Swapping
  const tabs = document.querySelectorAll(".input-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const targetTab = tab.getAttribute("data-tab");
      tabPanels.forEach(panel => {
        panel.classList.remove("active");
        if (panel.getAttribute("id") === `tab-panel-${targetTab}`) {
          panel.classList.add("active");
        }
      });
    });
  });

  // Image Drag and Drop Simulator
  const dropzone = document.getElementById("image-dropzone");
  const fileInput = document.getElementById("scanner-file-input");
  const previewBox = document.getElementById("image-preview-box");
  const previewImage = document.getElementById("uploaded-image-preview");
  const removePreviewBtn = document.getElementById("remove-preview-btn");
  const scannerTextInput = document.getElementById("scanner-text-input");

  if (fileInput && dropzone) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          previewImage.src = evt.target.result;
          dropzone.style.display = "none";
          previewBox.style.display = "flex";
          
          // Populate the text box with simulated OCR text based on image
          scannerTextInput.value = `[OCR Extract] Screenshot scan from file: '${file.name}'. Claim text: A massive solar flare is predicted to black out global internet systems next week.`;
        };
        reader.readAsDataURL(file);
      }
    });

    removePreviewBtn.addEventListener("click", () => {
      fileInput.value = "";
      previewImage.src = "#";
      previewBox.style.display = "none";
      dropzone.style.display = "flex";
      scannerTextInput.value = "";
    });
  }

  // Scan Button Trigger
  const runScanBtn = document.getElementById("btn-run-scan");
  runScanBtn.addEventListener("click", runClaimScannerDiagnostic);
}

function runClaimScannerDiagnostic() {
  const textInput = document.getElementById("scanner-text-input");
  const urlInput = document.getElementById("scanner-url-input");
  const depthInput = document.getElementById("scanner-depth");
  
  // Determine current active input tab
  const activeTab = document.querySelector(".input-tab.active").getAttribute("data-tab");
  let queryText = "";

  if (activeTab === "text" || activeTab === "image") {
    queryText = textInput.value.trim();
  } else {
    queryText = urlInput.value.trim();
  }

  if (queryText === "") {
    alert("Please input a claim, URL, or screenshot to scan.");
    return;
  }

  // Show Loading HUD, Hide results & empty states
  const emptyHud = document.getElementById("scanner-empty-hud");
  const loadingHud = document.getElementById("scanner-loading-hud");
  const resultsHud = document.getElementById("scanner-results-hud");

  emptyHud.style.display = "none";
  resultsHud.style.display = "none";
  loadingHud.style.display = "flex";

  // Reset loading step classes
  const steps = ["step-0", "step-1", "step-2", "step-3"];
  steps.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.className = "step-item pending";
  });

  // Start the backend request immediately
  const depth = depthInput ? depthInput.value : "standard";
  let apiResult = null;
  let apiError = null;

  fetch("/api/scans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: queryText, depth: depth })
  })
  .then(res => {
    if (!res.ok) throw new Error("Failed to scan claim");
    return res.json();
  })
  .then(data => {
    apiResult = data;
  })
  .catch(err => {
    console.error("Backend scan failed, falling back to mock:", err);
    apiError = err;
  });

  // Run the visual multi-stage scans (1 sec per step)
  let stage = 0;
  const statusTitles = [
    "Compiling Textual Semantic Vectors...",
    "Querying Public Fact-Checking Indexes...",
    "Verifying Domain Authority & Credibility...",
    "Correlating Clickbait and Political Leaning..."
  ];

  const statusHeader = loadingHud.querySelector(".loading-status-title");

  const interval = setInterval(() => {
    if (stage < 4) {
      // Mark current active
      const currentEl = document.getElementById(`step-${stage}`);
      if (currentEl) currentEl.className = "step-item active";
      if (statusHeader) statusHeader.textContent = statusTitles[stage];

      if (stage > 0) {
        // Mark previous done
        const prevEl = document.getElementById(`step-${stage-1}`);
        if (prevEl) prevEl.className = "step-item done";
      }
      stage++;
    } else {
      clearInterval(interval);
      // Mark last one done
      const lastEl = document.getElementById("step-3");
      if (lastEl) lastEl.className = "step-item done";
      
      // Check if we received API results
      if (apiResult) {
        generateScannerReport(apiResult);
      } else if (apiError) {
        alert("Backend analysis failed. Using offline rule-based evaluation.");
        const fallbackData = simulateLocalReportData(queryText);
        generateScannerReport(fallbackData);
      } else {
        // API is taking longer than 4 seconds. Wait for it.
        if (statusHeader) statusHeader.textContent = "Finalizing neural consensus checks...";
        const waitInterval = setInterval(() => {
          if (apiResult) {
            clearInterval(waitInterval);
            generateScannerReport(apiResult);
          } else if (apiError) {
            clearInterval(waitInterval);
            alert("Backend analysis failed. Using offline rule-based evaluation.");
            const fallbackData = simulateLocalReportData(queryText);
            generateScannerReport(fallbackData);
          }
        }, 500);
      }
    }
  }, 1000);
}

function simulateLocalReportData(query) {
  let parsedQuery = query.toLowerCase();
  const customKeywords = state.flaggedKeywords.split(",").map(k => k.trim().toLowerCase());
  
  let score = 0;
  let verdictText = "";
  let shortDesc = "";
  let narrative = "";
  let highlights = [];
  let biasValue = 50; 
  let clickbaitRating = 20;
  let sensationalismRating = 15;
  let citations = [];

  let keywordMatch = false;
  for (const kw of customKeywords) {
    if (parsedQuery.includes(kw) && kw !== "") {
      keywordMatch = true;
      break;
    }
  }

  if (keywordMatch || parsedQuery.includes("zombie") || parsedQuery.includes("gold dust") || parsedQuery.includes("ph cure") || parsedQuery.includes("bank freeze")) {
    score = Math.floor(Math.random() * 18) + 5; 
    verdictText = "FABRICATED / LIES";
    shortDesc = "This claim contains heavily modified or completely falsified narratives that have been thoroughly debunked by fact-check registries.";
    narrative = `Local Heuristic Mode: The input claim overlaps directly with flagged disinformation vectors targeting health, finance, and global policy. Snopes and WHO have explicitly marked similar claims as critical disinformation.`;
    highlights = [
      "Factual correlation: 0.0% overlap with validated journals.",
      "Identified critical trigger words matching known viral rumor models.",
      "Primary source links lead to deleted social accounts and unverified domains."
    ];
    biasValue = Math.floor(Math.random() * 40) + 30;
    clickbaitRating = Math.floor(Math.random() * 20) + 75; 
    sensationalismRating = Math.floor(Math.random() * 20) + 80;
    citations = [
      { source: "WHO Fact Checking Hub", title: "Debunking viral home cures and microchip claims", verdict: "False", url: "https://who.int" },
      { source: "Snopes Fact Check", title: "Fact Check: The truth behind the automated smart meter alerts", verdict: "False", url: "https://snopes.com" }
    ];
  }
  else if (parsedQuery.includes("mars") || parsedQuery.includes("asteroid") || parsedQuery.includes("tectonic") || parsedQuery.includes("volcano") || parsedQuery.includes("solar flare")) {
    score = Math.floor(Math.random() * 25) + 30; 
    verdictText = "MISLEADING / EXAGGERATED";
    shortDesc = "The core assertion of this claim holds a grain of truth, but is wrapped in sensationalized speculation or severely outdated facts.";
    narrative = `Local Heuristic Mode: Our semantic engine found a factual source reference to a minor scientific event, but it has been heavily re-contextualized to incite public alarm or engagement.`;
    highlights = [
      "Grain of Truth: A real scientific report exists regarding these planetary orbits.",
      "Out of Context: The data has been altered to predict catastrophic earthquakes.",
      "Source verification: Verified space institutions have issued official corrections."
    ];
    biasValue = Math.floor(Math.random() * 15) + 42; 
    clickbaitRating = Math.floor(Math.random() * 20) + 60; 
    sensationalismRating = Math.floor(Math.random() * 20) + 55;
    citations = [
      { source: "NASA JPL Orbit Registry", title: "Close approaches of near-Earth asteroids and solar event logs", verdict: "Misleading", url: "https://jpl.nasa.gov" },
      { source: "PolitiFact Science", title: "Is Earth's crust shaking due to solar winds? Explaining the facts", verdict: "False", url: "https://politifact.com" }
    ];
  }
  else if (parsedQuery.includes("climate") || parsedQuery.includes("nasa") || parsedQuery.includes("study") || parsedQuery.includes(" Lancet ") || parsedQuery.includes("greenland")) {
    score = Math.floor(Math.random() * 15) + 80; 
    verdictText = "VERIFIED TRUE";
    shortDesc = "The claims match peer-reviewed scientific papers and statements from authorized agencies with no signs of context manipulation.";
    narrative = `Local Heuristic Mode: The input claim is strongly supported by scientific consensus and verified satellite measurements. The source is reputable.`;
    highlights = [
      "High correlation with NASA JPL and IPCC scientific registers.",
      "No loaded vocabulary or clickbait headlines found.",
      "Direct alignment with published data models."
    ];
    biasValue = 50 + (Math.random() > 0.5 ? 2 : -2); 
    clickbaitRating = Math.floor(Math.random() * 15) + 5; 
    sensationalismRating = Math.floor(Math.random() * 15) + 8;
    citations = [
      { source: "IPCC Reports", title: "Climate Change 2026: Impacts, Adaptation, and Vulnerability Summary", verdict: "True", url: "https://ipcc.ch" },
      { source: "NASA Earth Observatory", title: "Greenland Ice Sheet Mass Balances and Gravity Telemetry", verdict: "True", url: "https://nasa.gov" }
    ];
  }
  else {
    score = Math.floor(Math.random() * 50) + 35; 
    if (score < 45) {
      verdictText = "UNVERIFIED / SUSPICIOUS";
      shortDesc = "The claim cannot be reliably verified due to insufficient public citations and low author domain credibility.";
    } else if (score < 75) {
      verdictText = "PARTIALLY TRUE / SATIRE";
      shortDesc = "The claim is mostly true, but combines satirical or subjective elements that change the factual weight.";
    } else {
      verdictText = "VERIFIED TRUE";
      shortDesc = "The claim matches verified articles and reports from primary media databases.";
    }
    narrative = `Local Heuristic Mode: We processed the custom claim using our local keyword-matching algorithm. The resulting truth index is ${score}%.`;
    highlights = [
      `Factual index rating at ${score}%.`,
      "Syntactic structures point to a moderate degree of clickbait construction.",
      "The domain of origin shows medium trust levels."
    ];
    biasValue = Math.floor(Math.random() * 40) + 30;
    clickbaitRating = Math.floor(Math.random() * 30) + 20;
    sensationalismRating = Math.floor(Math.random() * 30) + 25;
    citations = [
      { source: "Reuters Fact Check", title: "Verifying user-submitted claims regarding current viral events", verdict: "Unverified", url: "https://reuters.com" }
    ];
  }

  return {
    text: query,
    score: score,
    verdict: verdictText,
    short_desc: shortDesc,
    narrative: narrative,
    highlights: highlights,
    bias_value: biasValue,
    bias_text: biasValue < 40 ? "Slightly Left Leaning" : (biasValue > 60 ? "Slightly Right Leaning" : "Neutral / Objective"),
    clickbait_rating: clickbaitRating,
    sensationalism_rating: sensationalismRating,
    citations: citations,
    isLocalFallback: true
  };
}

function generateScannerReport(scanData) {
  // Hide Loading HUD, Show Results
  document.getElementById("scanner-loading-hud").style.display = "none";
  document.getElementById("scanner-results-hud").style.display = "flex";

  const score = scanData.score;
  const verdictText = scanData.verdict;
  const shortDesc = scanData.short_desc;
  const narrative = scanData.narrative;
  const highlights = scanData.highlights || [];
  const biasValue = scanData.bias_value;
  const biasText = scanData.bias_text;
  const clickbaitRating = scanData.clickbait_rating;
  const sensationalismRating = scanData.sensationalism_rating;
  const citations = scanData.citations || [];

  // Render Verdict
  const verdictEl = document.getElementById("verdict-text");
  const verdictDescEl = document.getElementById("verdict-short-desc");
  
  if (verdictEl) {
    verdictEl.textContent = verdictText;
    verdictEl.className = "verdict-title";
    if (score < 35) verdictEl.classList.add("text-red");
    else if (score < 70) verdictEl.classList.add("text-amber");
    else verdictEl.classList.add("text-green");
  }
  if (verdictDescEl) verdictDescEl.textContent = shortDesc;

  // Render narrative summary
  const narrativeEl = document.getElementById("analysis-long-summary");
  if (narrativeEl) narrativeEl.textContent = narrative;

  // Render highlights
  const highlightsContainer = document.getElementById("analysis-highlights-list");
  if (highlightsContainer) {
    highlightsContainer.innerHTML = "";
    highlights.forEach(h => {
      const li = document.createElement("li");
      li.textContent = h;
      highlightsContainer.appendChild(li);
    });
  }

  // Render bias slider
  const biasMarker = document.getElementById("bias-marker");
  if (biasMarker) biasMarker.style.left = `${biasValue}%`;
  
  const biasTextEl = document.getElementById("bias-evaluation-text");
  if (biasTextEl) biasTextEl.textContent = biasText;

  // Render progress bars
  const cbVal = document.getElementById("clickbait-value");
  const cbBar = document.getElementById("clickbait-bar");
  if (cbVal) cbVal.textContent = `${clickbaitRating}%`;
  if (cbBar) cbBar.style.width = `${clickbaitRating}%`;
  
  const sensVal = document.getElementById("sensational-value");
  const sensBar = document.getElementById("sensational-bar");
  if (sensVal) sensVal.textContent = `${sensationalismRating}%`;
  if (sensBar) sensBar.style.width = `${sensationalismRating}%`;

  // Render Citations
  const citationsContainer = document.getElementById("citations-list");
  if (citationsContainer) {
    citationsContainer.innerHTML = "";
    citations.forEach(c => {
      let statBadgeClass = "badge-green";
      if (c.verdict === "False") statBadgeClass = "badge-red";
      else if (c.verdict === "Misleading" || c.verdict === "Unverified") statBadgeClass = "badge-amber";

      const a = document.createElement("a");
      a.href = c.url;
      a.target = "_blank";
      a.className = "citation-item";
      a.innerHTML = `
        <div class="citation-source">${c.source}</div>
        <div class="citation-title" title="${c.title}">${c.title}</div>
        <div class="citation-status-badge ${statBadgeClass}">${c.verdict}</div>
      `;
      citationsContainer.appendChild(a);
    });
  }

  // Animate Radial Gauge Score
  animateRadialGauge(score);

  if (scanData.isLocalFallback) {
    const cleanQuery = scanData.text.length > 55 ? scanData.text.substring(0, 55) + "..." : scanData.text;
    state.scansHistory.unshift({
      id: "h_" + Date.now(),
      text: cleanQuery,
      score: score,
      verdict: score < 35 ? "FABRICATED" : (score < 70 ? "MISLEADING" : "VERIFIED TRUE"),
      time: "Just now"
    });
    if (state.scansHistory.length > 8) state.scansHistory.pop();
    saveStateToLocalStorage();
    updateDashboardStats();
    updateDashboardHistory();
  } else {
    // Refresh history from backend
    fetch("/api/scans")
      .then(res => res.json())
      .then(history => {
        state.scansHistory = history;
        updateDashboardStats();
        updateDashboardHistory();
      })
      .catch(err => console.error("Error updating scans history:", err));
  }
}

function animateRadialGauge(targetScore) {
  const canvas = document.getElementById("truth-gauge-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const scoreValEl = document.getElementById("gauge-score-value");

  let currentPercent = 0;
  const animSpeed = 2; // rate of increment

  function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Coordinates
    const x = canvas.width / 2;
    const y = canvas.height / 2;
    const radius = 64;
    const startAngle = 1.5 * Math.PI; // top of circle
    
    // Draw background grey circle track
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 10;
    ctx.stroke();
    
    // Calculate arc angle based on current percentage
    const endAngle = (currentPercent / 100) * 2 * Math.PI + startAngle;
    
    // Determine neon color based on percentage
    let strokeColor = "#ff0844"; // Red
    let shadowColor = "rgba(255, 8, 68, 0.4)";
    if (currentPercent > 35 && currentPercent < 70) {
      strokeColor = "#f7971e"; // Amber
      shadowColor = "rgba(247, 151, 30, 0.4)";
    } else if (currentPercent >= 70) {
      strokeColor = "#00f5a0"; // Emerald
      shadowColor = "rgba(0, 245, 160, 0.4)";
    }

    // Draw active glowing arc
    ctx.beginPath();
    ctx.arc(x, y, radius, startAngle, endAngle);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.shadowBlur = 10;
    ctx.shadowColor = shadowColor;
    ctx.stroke();

    // Reset shadow values for next draw
    ctx.shadowBlur = 0;

    // Update textual percentage
    scoreValEl.textContent = `${Math.floor(currentPercent)}%`;

    // Color text matching the arc
    scoreValEl.style.color = strokeColor;

    if (currentPercent < targetScore) {
      currentPercent += animSpeed;
      if (currentPercent > targetScore) currentPercent = targetScore;
      requestAnimationFrame(drawFrame);
    }
  }

  drawFrame();
}

// --- Social Feed Radar Logic ---
function initSocialFeed() {
  const refreshBtn = document.getElementById("btn-refresh-feed");
  
  // Connect check box triggers
  const twitterCheck = document.getElementById("feed-chan-twitter");
  const redditCheck = document.getElementById("feed-chan-reddit");
  const facebookCheck = document.getElementById("feed-chan-facebook");

  const filterHandler = () => {
    state.feedFilters.twitter = twitterCheck.checked;
    state.feedFilters.reddit = redditCheck.checked;
    state.feedFilters.facebook = facebookCheck.checked;
    saveStateToLocalStorage();
    renderSocialFeed();
  };

  if (twitterCheck && redditCheck && facebookCheck) {
    twitterCheck.addEventListener("change", filterHandler);
    redditCheck.addEventListener("change", filterHandler);
    facebookCheck.addEventListener("change", filterHandler);
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      if (state.visiblePostsCount < state.socialPosts.length) {
        state.visiblePostsCount++;
        state.feedBlockedBots += Math.floor(Math.random() * 5) + 1;
        
        try {
          await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ feedBlockedBots: state.feedBlockedBots })
          });
        } catch (e) {
          console.error("Failed to sync bots count to backend:", e);
        }
        
        saveStateToLocalStorage();
        renderSocialFeed();
        updateSocialMonitoringPanel();
      } else {
        alert("Social radar is fully synchronized with latest stream.");
      }
    });
  }

  // Initial draw
  renderSocialFeed();
  updateSocialMonitoringPanel();
}

function updateSocialMonitoringPanel() {
  const botsEl = document.getElementById("blocked-bots-count");
  if (botsEl) botsEl.textContent = state.feedBlockedBots;
}

function renderSocialFeed() {
  const container = document.getElementById("social-feed-stream");
  if (!container) return;

  container.innerHTML = "";

  // Slice socialPosts to only show active unlocked cards, then apply filter
  const visiblePosts = state.socialPosts.slice(0, state.visiblePostsCount);
  
  const filtered = visiblePosts.filter(p => {
    if (p.network === "twitter" && !state.feedFilters.twitter) return false;
    if (p.network === "reddit" && !state.feedFilters.reddit) return false;
    if (p.network === "facebook" && !state.feedFilters.facebook) return false;
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="history-empty-state">
        <p>No feeds active. Please enable at least one channel in filters.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(post => {
    const card = document.createElement("div");
    card.className = "social-post-card";
    card.id = `post-${post.id}`;

    let networkColor = "var(--text-muted)";
    if (post.network === "twitter") networkColor = "#1d9bf0";
    else if (post.network === "reddit") networkColor = "#ff4500";
    else if (post.network === "facebook") networkColor = "#1877f2";

    // Format avatar gradient backgrounds
    const seed = post.author.charCodeAt(0) + post.author.charCodeAt(1);
    const grad1 = `hsl(${seed % 360}, 65%, 45%)`;
    const grad2 = `hsl(( ${seed} + 120) % 360, 65%, 35%)`;

    card.innerHTML = `
      <div class="post-scanner-ray"></div>
      <div class="post-header">
        <div class="post-author">
          <div class="author-avatar" style="background: linear-gradient(135deg, ${grad1}, ${grad2})">${post.avatar}</div>
          <div class="author-meta">
            <span class="author-name">${post.author}</span>
            <span class="author-handle">${post.handle}</span>
          </div>
        </div>
        <span class="post-network-badge" style="color: ${networkColor}">${post.network}</span>
      </div>
      <p class="post-content">${post.content}</p>
      <div class="post-actions-row">
        <div class="engagement-stats">
          <span class="engagement-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            ${post.likes}
          </span>
          <span class="engagement-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            ${post.retweets}
          </span>
        </div>
        
        ${post.scanned ? 
          `<span class="badge ${post.verdict === 'verified' ? 'badge-green' : (post.verdict === 'misleading' ? 'badge-amber' : 'badge-red')}">${post.verdict.toUpperCase()}</span>` : 
          `<button class="scan-post-btn" onclick="scanSocialPostCard('${post.id}')">Scan Post</button>`
        }
      </div>

      <div class="post-community-notes ${post.scanned ? 'notes-' + post.verdict : ''}" style="${post.scanned ? 'display: block;' : ''}">
        <div class="notes-header ${post.verdict === 'verified' ? 'text-green' : (post.verdict === 'misleading' ? 'text-amber' : 'text-red')}">
          AI Radar Verdict: ${post.verdict.toUpperCase()} (${post.score}% Score)
        </div>
        <p class="notes-text">${post.notes}</p>
      </div>
    `;

    container.appendChild(card);
  });
}

// Global hook triggered from inline button onclick
window.scanSocialPostCard = async function(postId) {
  const card = document.getElementById(`post-${postId}`);
  if (!card) return;

  const btn = card.querySelector(".scan-post-btn");
  const ray = card.querySelector(".post-scanner-ray");

  // Disable button
  if (btn) btn.style.display = "none";
  // Run sweep animation
  if (ray) ray.style.display = "block";

  try {
    const res = await fetch(`/api/posts/${postId}/scan`, { method: 'POST' });
    if (!res.ok) throw new Error("Failed to scan social post");
    const updatedPost = await res.json();
    
    // Update state post in memory
    const postIdx = state.socialPosts.findIndex(p => p.id === postId);
    if (postIdx > -1) {
      state.socialPosts[postIdx] = updatedPost;
    }
    
    // Refresh scans list in background
    const scansRes = await fetch("/api/scans");
    if (scansRes.ok) {
      state.scansHistory = await scansRes.json();
      updateDashboardHistory();
    }
    
    saveStateToLocalStorage();
    updateDashboardStats();
    
    // Hide sweep animation & Rerender feed to show notes overlay
    if (ray) ray.style.display = "none";
    renderSocialFeed();
  } catch (err) {
    console.error("Error scanning post:", err);
    alert("Backend analysis failed. Using offline rule-based evaluation.");
    if (ray) ray.style.display = "none";
    
    // Offline local fallback scan
    const postIdx = state.socialPosts.findIndex(p => p.id === postId);
    if (postIdx > -1) {
      const p = state.socialPosts[postIdx];
      const localResult = simulateLocalReportData(p.content);
      
      const verdictMap = {
        "VERIFIED TRUE": "verified",
        "MISLEADING / EXAGGERATED": "misleading",
        "FABRICATED / LIES": "fabricated",
        "UNVERIFIED / SUSPICIOUS": "misleading",
        "PARTIALLY TRUE / SATIRE": "misleading"
      };
      
      p.scanned = true;
      p.score = localResult.score;
      p.verdict = verdictMap[localResult.verdict] || "fabricated";
      p.notes = localResult.short_desc;
      
      // Save locally
      saveStateToLocalStorage();
      updateDashboardStats();
      
      // Also inject into scans history
      state.scansHistory.unshift({
        id: "h_soc_local_" + Date.now(),
        text: `[Offline Scan] ${p.author}: ${p.content.substring(0, 40)}...`,
        score: p.score,
        verdict: localResult.verdict,
        time: "Just now"
      });
      updateDashboardHistory();
      renderSocialFeed();
    }
  }
};

// --- Misinformation Explorer Logic ---
function initExplorer() {
  const grid = document.getElementById("explorer-rumors-grid");
  const searchInput = document.getElementById("explorer-search-input");
  const filtersContainer = document.getElementById("explorer-category-filters");

  if (!grid || !filtersContainer || !searchInput) return;

  let currentCategory = "all";
  let searchQuery = "";

  const renderExplorer = () => {
    grid.innerHTML = "";
    
    const filtered = DEFAULT_RUMORS.filter(rumor => {
      // Category filter
      if (currentCategory !== "all" && rumor.category !== currentCategory) return false;
      // Search query filter
      if (searchQuery !== "") {
        const term = searchQuery.toLowerCase();
        return rumor.title.toLowerCase().includes(term) || rumor.desc.toLowerCase().includes(term);
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="history-empty-state" style="grid-column: span 3;">
          <p>No matching debunked claims found in catalog.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(rumor => {
      const card = document.createElement("div");
      card.className = "rumor-card";
      
      let badgeClass = "badge-red";
      if (rumor.verdict === "misleading") badgeClass = "badge-amber";

      card.innerHTML = `
        <div class="rumor-header">
          <span class="rumor-cat">${rumor.category}</span>
          <span class="rumor-verdict-tag ${badgeClass}">${rumor.verdict.toUpperCase()}</span>
        </div>
        <h3 class="rumor-title">${rumor.title}</h3>
        <p class="rumor-desc">${rumor.desc}</p>
        <div class="rumor-footer">
          <span>Debunked by: <span class="rumor-source">${rumor.source}</span></span>
          <span>${rumor.date}</span>
        </div>
      `;
      grid.appendChild(card);
    });
  };

  // Filter button clicks
  filtersContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-pill");
    if (!btn) return;

    filtersContainer.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    currentCategory = btn.getAttribute("data-cat");
    renderExplorer();
  });

  // Search input typing
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderExplorer();
  });

  // Init list
  renderExplorer();
}

// --- Settings Page Logic ---
function initSettings() {
  const modelSelect = document.getElementById("settings-model-select");
  const sensitivitySlider = document.getElementById("settings-sensitivity");
  const sensitivityVal = document.getElementById("val-sensitivity");
  const keywordsInput = document.getElementById("settings-flagged-keywords");
  
  const headerModelName = document.getElementById("header-model-name");
  
  const resetBtn = document.getElementById("btn-reset-database");
  const feedbackMsg = document.getElementById("settings-feedback-text");

  // Sync controls with current state
  if (modelSelect) {
    modelSelect.value = state.selectedModel;
    modelSelect.addEventListener("change", async (e) => {
      state.selectedModel = e.target.value;
      
      // Update header
      let modelLabel = "Sentinel-4o (Active)";
      if (state.selectedModel === "truth_net") modelLabel = "TruthNet (Active)";
      else if (state.selectedModel === "llama") modelLabel = "Llama-3 (Active)";
      if (headerModelName) headerModelName.textContent = modelLabel;
      
      saveStateToLocalStorage();
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedModel: state.selectedModel })
        });
      } catch (err) {
        console.error("Failed to save model to backend settings:", err);
      }
    });
  }

  if (sensitivitySlider) {
    sensitivitySlider.value = state.sensitivity;
    if (sensitivityVal) sensitivityVal.textContent = `${state.sensitivity}%`;
    
    sensitivitySlider.addEventListener("input", (e) => {
      state.sensitivity = e.target.value;
      if (sensitivityVal) sensitivityVal.textContent = `${state.sensitivity}%`;
    });

    sensitivitySlider.addEventListener("change", async (e) => {
      saveStateToLocalStorage();
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sensitivity: parseInt(state.sensitivity) })
        });
      } catch (err) {
        console.error("Failed to save sensitivity to backend settings:", err);
      }
    });
  }

  if (keywordsInput) {
    keywordsInput.value = state.flaggedKeywords;
    keywordsInput.addEventListener("change", async (e) => {
      state.flaggedKeywords = e.target.value;
      saveStateToLocalStorage();
      try {
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ flaggedKeywords: state.flaggedKeywords })
        });
      } catch (err) {
        console.error("Failed to save keywords to backend settings:", err);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      if (confirm("Are you sure you want to restore default values? This clears analysis statistics.")) {
        try {
          const res = await fetch("/api/reset", { method: "POST" });
          if (res.ok) {
            await loadStateFromBackend();
          } else {
            throw new Error("Reset response not OK");
          }
        } catch (e) {
          console.error("Failed to reset backend database, using local storage reset:", e);
          localStorage.removeItem("verity_state");
          loadStateFromLocalStorage();
        }
        
        // Refresh UI components
        updateDashboardStats();
        updateDashboardHistory();
        renderSocialFeed();
        initExplorer();
        
        // Sync values in UI
        if (modelSelect) modelSelect.value = state.selectedModel;
        if (sensitivitySlider) {
          sensitivitySlider.value = state.sensitivity;
          if (sensitivityVal) sensitivityVal.textContent = `${state.sensitivity}%`;
        }
        if (keywordsInput) keywordsInput.value = state.flaggedKeywords;

        // Show toast feedback
        if (feedbackMsg) {
          feedbackMsg.style.opacity = 1;
          feedbackMsg.textContent = "Database successfully restored to default.";
          setTimeout(() => {
            feedbackMsg.style.opacity = 0;
          }, 3000);
        }
      }
    });
  }
}
