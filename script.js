/* App Data Layer */
const cases = [
  {
    id: "0042",
    subject: "The Hargrove Estate Fire",
    summary:
      "On the night of March 3rd, 1987, a fire consumed the east wing of the Hargrove Estate in rural Dunmore County. The primary resident, Edmund Hargrove, was found unresponsive outside the structure. Official reports cited electrical fault. Three witnesses later recanted their statements. No charges were filed.",
    status: "Unsolved",
    redacted: ["Edmund Hargrove", "electrical fault", "Three witnesses"],
  },
  {
    id: "0078",
    subject: "Disappearance of Lena Voss",
    summary:
      "Lena Voss, 34, a cartographer employed by the federal land survey office, vanished on September 11th, 2001 — not in connection with national events, but during a routine field assignment in the Redwater Basin. Her vehicle was recovered. Her instruments were recovered. Lena was not.",
    status: "Missing — No Leads",
    redacted: ["federal land survey office", "Redwater Basin"],
  },
  {
    id: "0103",
    subject: "The Aldgate Correspondent",
    summary:
      "Between June and November 2009, seven letters were received by the Aldgate municipal office, each predicting a minor infrastructure failure with precise detail. Each prediction proved accurate within 72 hours. The letters stopped after the seventh. The author was never identified. Handwriting analysis was inconclusive.",
    status: "Closed — Unexplained",
    redacted: ["Aldgate municipal office", "72 hours", "Handwriting analysis"],
  },
  {
    id: "0119",
    subject: "Death of Victor Callan",
    summary:
      "Victor Callan, a retired forensic accountant, was found deceased in his home office on February 28th, 2014. Cause of death was ruled cardiac arrest. His personal files had been methodically removed — not ransacked, removed. His former employer declined to cooperate with investigators citing attorney-client privilege.",
    status: "Unsolved",
    redacted: ["forensic accountant", "cardiac arrest", "attorney-client privilege"],
  },
  {
    id: "0137",
    subject: "The Whitmore Signal",
    summary:
      "In August 2019, residents across a twelve-block radius of Whitmore Heights reported identical auditory phenomena between 2:00 and 2:17 AM on three consecutive nights. No broadcast source was identified. Spectrum analysis recorded a frequency with no registered origin. Reports ceased following a visit from two unidentified federal agents.",
    status: "Classified — Refer to Bureau",
    redacted: ["Whitmore Heights", "Spectrum analysis", "two unidentified federal agents"],
  },
];


/* State */
let currentIndex = 0;


/* DOM References */
const fileCounter  = document.getElementById("fileCounter");
const dossierCard  = document.getElementById("dossierCard");
const caseNumber   = document.getElementById("caseNumber");
const caseSubject  = document.getElementById("caseSubject");
const caseSummary  = document.getElementById("caseSummary");
const caseStatus   = document.getElementById("caseStatus");
const declassifyBtn = document.getElementById("declassifyBtn");
const prevBtn      = document.getElementById("prevBtn");
const nextBtn      = document.getElementById("nextBtn");
const themeToggle  = document.getElementById("themeToggle");
const bookmarkBtn = document.getElementById("bookmarkBtn");


/* Redaction Engine */
function buildRedactedSummary(summary, redactedPhrases) {
  let processedText = summary;

  redactedPhrases.forEach((phrase) => {
    const escapedPhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escapedPhrase, "g");

    processedText = processedText.replace(
      regex,
      `<span class="redacted-word">${phrase}</span>`
    );
  });

  return processedText;
}


/* Declassification Handler */
function handleDeclassify() {
  const redactedWords = caseSummary.querySelectorAll(".redacted-word");

  redactedWords.forEach((span) => {
    span.classList.add("is-revealed");
  });

  declassifyBtn.textContent = "✓ Declassified";
  declassifyBtn.classList.add("is-declassified");
}



/* Bookmark Engine */
function getBookmarks() {
  const stored = localStorage.getItem("coldcase-bookmarks");
  return stored ? JSON.parse(stored) : [];
}

function saveBookmarks(bookmarks) {
  localStorage.setItem("coldcase-bookmarks", JSON.stringify(bookmarks));
}

function isBookmarked(caseId) {
  return getBookmarks().includes(caseId);
}

function handleBookmark() {
  const caseId    = cases[currentIndex].id;
  let bookmarks   = getBookmarks();

  if (bookmarks.includes(caseId)) {
    // Already bookmarked — remove it
    bookmarks = bookmarks.filter((id) => id !== caseId);
    bookmarkBtn.classList.remove("is-bookmarked");
    bookmarkBtn.querySelector(".bookmark-label").textContent = "FLAG CASE";
  } else {
    // Not bookmarked — add it
    bookmarks.push(caseId);
    bookmarkBtn.classList.add("is-bookmarked");
    bookmarkBtn.querySelector(".bookmark-label").textContent = "FLAGGED";
  }

  saveBookmarks(bookmarks);
}


/* Render Engine */
function renderCase(index) {
  const activeCase = cases[index];

  // Update file counter
  fileCounter.textContent = `FILE ${index + 1} OF ${cases.length}`;

  // Update card content
  caseNumber.textContent  = `#${activeCase.id}`;
  caseSubject.textContent = activeCase.subject;
  caseSummary.innerHTML = buildRedactedSummary(
        activeCase.summary,
        activeCase.redacted
    );
  caseStatus.textContent  = activeCase.status;

  // Replay the stamp animation
  replayStampAnimation();
 
  const bookmarked = isBookmarked(activeCase.id);
  bookmarkBtn.classList.toggle("is-bookmarked", bookmarked);
  bookmarkBtn.querySelector(".bookmark-label").textContent = bookmarked
  ? "FLAGGED"
  : "FLAG CASE";

  declassifyBtn.textContent = "⬛ Request Declassification";
  declassifyBtn.classList.remove("is-declassified");
  // Update button states
  updateButtons(index);
}


/* Stamp Animation */
function replayStampAnimation() {
  const stamp = dossierCard.querySelector(".card-stamp");

  stamp.style.animation = "none";

  // Force the browser to acknowledge the removal
  // before reapplying — this is called a reflow.
  stamp.offsetHeight;

  stamp.style.animation = "";
}


/* Button State */
function updateButtons(index) {
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === cases.length - 1;
}


/* Transition Engine */
function transitionToCase(newIndex) {
  // Step 1 — disable buttons during transition
  // prevents double-clicking mid-animation
  prevBtn.disabled = true;
  nextBtn.disabled = true;

  // Step 2 — fade out
  dossierCard.classList.remove("is-visible");
  dossierCard.classList.add("is-hidden");

  // Step 3 — wait for fade out to finish, then update
  setTimeout(() => {
    currentIndex = newIndex;
    renderCase(currentIndex);

    // Step 4 — fade back in
    dossierCard.classList.remove("is-hidden");
    dossierCard.classList.add("is-visible");
  }, 200);
}



/* App Navigation Handlers */
function handleNext() {
  if (currentIndex < cases.length - 1) {
    transitionToCase(currentIndex + 1);
  }
}

function handlePrev() {
  if (currentIndex > 0) {
    transitionToCase(currentIndex - 1);
  }
}


/* App Theme Toggle */
function handleThemeToggle() {
  const root         = document.documentElement;
  const currentTheme = root.getAttribute("data-theme");
  const nextTheme    = currentTheme === "light" ? "dark" : "light";

  root.setAttribute("data-theme", nextTheme);
  themeToggle.textContent = nextTheme === "dark" ? "☾" : "☀";
}


/* Event Listeners */
nextBtn.addEventListener("click", handleNext);
prevBtn.addEventListener("click", handlePrev);
themeToggle.addEventListener("click", handleThemeToggle);
declassifyBtn.addEventListener("click", handleDeclassify);
bookmarkBtn.addEventListener("click", handleBookmark);


/* Initialization */
dossierCard.classList.add("is-visible");
renderCase(currentIndex);