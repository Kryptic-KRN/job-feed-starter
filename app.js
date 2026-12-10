const cityAliases = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

const searchInput = document.querySelector("#searchInput");
const cityFilter = document.querySelector("#cityFilter");
const clearFilters = document.querySelector("#clearFilters");
const jobsContainer = document.querySelector("#jobs");
const jobTemplate = document.querySelector("#jobTemplate");
const jobCount = document.querySelector("#jobCount");

let jobs = [];

function normalizeCity(city) {
  const cleaned = String(city || "").trim();
  const key = cleaned.toLowerCase();
  const titled = key.replace(/\b\w/g, letter => letter.toUpperCase());
  return cityAliases[key] || titled;
}

function minYears(experience) {
  const text = String(experience || "").toLowerCase();
  if (text.includes("fresher") || text.includes("intern")) return 0;
  const numbers = text.match(/\d+/g);
  return numbers ? Number(numbers[0]) : null;
}

function isFresher(job) {
  const years = minYears(job.experience);
  return years !== null && years <= 1;
}

function dedupe(list) {
  const seen = new Set();
  return list.filter(job => {
    const key = [job.company, job.title, normalizeCity(job.city)]
      .map(value => String(value || "").trim().toLowerCase())
      .join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function formatDate(date) {
  if (!date) return "Recent";
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? date
    : parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function render() {
  const selectedCity = cityFilter.value;
  const query = searchInput.value.trim().toLowerCase();

  const filtered = dedupe(jobs)
    .filter(isFresher)
    .filter(job => !selectedCity || normalizeCity(job.city) === selectedCity)
    .filter(job => {
      if (!query) return true;
      return `${job.title} ${job.company}`.toLowerCase().includes(query);
    })
    .sort((a, b) => String(b.posted_on || "").localeCompare(String(a.posted_on || "")))
    .map(job => ({ ...job, city: normalizeCity(job.city) }));

  jobsContainer.replaceChildren();
  jobCount.textContent = `${filtered.length} role${filtered.length === 1 ? "" : "s"}`;
  clearFilters.hidden = !selectedCity && !query;

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No matching fresher roles found.";
    jobsContainer.append(empty);
    return;
  }

  const fragment = document.documentFragment ? document.createDocumentFragment() : document.createDocumentFragment();
  filtered.forEach(job => {
    const card = jobTemplate.content.cloneNode(true);
    card.querySelector(".company").textContent = job.company;
    card.querySelector(".title").textContent = job.title;
    card.querySelector(".location").textContent = job.city;
    card.querySelector(".experience").textContent = job.experience;
    card.querySelector(".posted").textContent = formatDate(job.posted_on);
    card.querySelector(".apply").href = job.url || "#";
    fragment.append(card);
  });
  jobsContainer.append(fragment);
}

async function init() {
  try {
    const response = await fetch("data/jobs.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    jobs = await response.json();

    const cities = [...new Set(dedupe(jobs).filter(isFresher).map(job => normalizeCity(job.city)))]
      .sort((a, b) => a.localeCompare(b));
    cities.forEach(city => {
      const option = document.createElement("option");
      option.value = city;
      option.textContent = city;
      cityFilter.append(option);
    });
    render();
  } catch (error) {
    jobCount.textContent = "Unavailable";
    jobsContainer.innerHTML = '<div class="empty">Could not load the job feed.</div>';
    console.error(error);
  }
}

searchInput.addEventListener("input", render);
cityFilter.addEventListener("change", render);
clearFilters.addEventListener("click", () => {
  searchInput.value = "";
  cityFilter.value = "";
  render();
  searchInput.focus();
});

init();
