(() => {
  const MAX_SKILL_SELECTION = 5;
  const SWIPE_THRESHOLD = 120;

  const STORAGE_KEYS = {
    token: "jt_token",
    qna: "jt_qna",
    resumeSkills: "jt_resume_skills",
    wishlist: "jt_wishlist",
    disliked: "jt_disliked",
    profile: "jt_profile",
    applications: "jt_applications",
  };

  const state = {
    jobs: [],
    companies: {},
    skills: [],
    swipeIndex: 0,
    swipeScores: [],
    currentJob: null,
  };

  const selectors = {
    loginForm: "#login-form",
    qnaForm: "#qna-form",
    resumeForm: "#resume-form",
    swipeContainer: "#swipe-container",
    swipeCard: ".swipe-card",
    swipeButtons: "[data-swipe]",
    quickApplyButton: "[data-quick-apply]",
    companyLink: "[data-company-link]",
    wishlistList: "#wishlist-list",
    dislikedList: "#disliked-list",
    applicationsList: "#applications-list",
    skillList: "#profile-skill-list",
    searchForm: "#search-form",
    searchResults: "#search-results",
    applyModal: "#apply-modal",
    applyForm: "#apply-form",
    preferredSkillsContainer: "#preferred-skills-container",
  };

  const FALLBACK_JOBS = [
    {
      title: "AI Product Engineer",
      company: "Neon Labs",
      location: "Remote",
      description: "Drive AI-forward product experiences and ship rapid experiments for candidate discovery.",
      salary_range: "$120k-$150k",
      skills: ["Python", "TensorFlow", "Django", "Product Thinking"],
      metadata: { workStyle: "remote", focus: "data", level: "senior" },
    },
    {
      title: "Frontend Experience Designer",
      company: "GlassWave",
      location: "Noida",
      description: "Shape glassmorphism-driven user interactions for swipe-based job experiences.",
      salary_range: "$90k-$115k",
      skills: ["JavaScript", "CSS", "HTML", "Animations"],
      metadata: { workStyle: "onsite", focus: "design", level: "mid" },
    },
    {
      title: "Full Stack Matchmaker",
      company: "SwipeRight Careers",
      location: "Remote",
      description: "Own the matchmaking APIs and slick UI powering JobTinder.",
      salary_range: "$110k-$140k",
      skills: ["Python", "Django", "PostgreSQL", "JavaScript"],
      metadata: { workStyle: "remote", focus: "fullstack", level: "senior" },
    },
    {
      title: "Data Ingestion Lead",
      company: "VectorAI",
      location: "Hybrid - Gurgaon",
      description: "Build resilient pipelines that bring new job feeds into the platform daily.",
      salary_range: "$105k-$135k",
      skills: ["Python", "Airflow", "Kafka", "SQL"],
      metadata: { workStyle: "hybrid", focus: "data", level: "senior" },
    },
    {
      title: "Mobile-first UX Specialist",
      company: "PocketHire",
      location: "Bangalore",
      description: "Prototype neon-themed swipe interactions optimized for candidates on the go.",
      salary_range: "$85k-$110k",
      skills: ["UX Research", "Figma", "Prototyping", "CSS"],
      metadata: { workStyle: "hybrid", focus: "design", level: "mid" },
    },
    {
      title: "Realtime Matching Engineer",
      company: "SyncStream",
      location: "Noida",
      description: "Deliver realtime websocket updates for recruiter-candidate matchmaking dashboards.",
      salary_range: "$115k-$140k",
      skills: ["Python", "Redis", "WebSockets", "Celery"],
      metadata: { workStyle: "onsite", focus: "backend", level: "senior" },
    },
    {
      title: "DevOps Reliability Specialist",
      company: "Uptime Guild",
      location: "Remote",
      description: "Maintain resilient CI/CD pipelines and infrastructure for hackathon deployments.",
      salary_range: "$100k-$130k",
      skills: ["Docker", "Kubernetes", "CI/CD", "Monitoring"],
      metadata: { workStyle: "remote", focus: "devops", level: "senior" },
    },
    {
      title: "Talent Analytics Engineer",
      company: "Insight Orbit",
      location: "Hybrid - Pune",
      description: "Analyze candidate signals to recommend swipe order and feedback loops.",
      salary_range: "$95k-$120k",
      skills: ["Python", "Pandas", "Data Visualization", "SQL"],
      metadata: { workStyle: "hybrid", focus: "data", level: "mid" },
    },
  ];

  const FALLBACK_COMPANIES = [
    {
      name: "Neon Labs",
      logo: "images/placeholder.svg",
      about: "Neon Labs crafts luminous AI tooling for job seekers and hiring teams.",
      culture: ["remote-first", "async", "product-led"],
      salary: "$120k-$150k",
    },
    {
      name: "GlassWave",
      logo: "images/placeholder.svg",
      about: "GlassWave builds cutting-edge UI for swipe-centric experiences.",
      culture: ["design-obsessed", "office vibe"],
      salary: "$90k-$115k",
    },
    {
      name: "SwipeRight Careers",
      logo: "images/placeholder.svg",
      about: "SwipeRight Careers matches ambitious talent with dream companies in real-time.",
      culture: ["fast-paced", "remote-friendly"],
      salary: "$110k-$140k",
    },
    {
      name: "VectorAI",
      logo: "images/placeholder.svg",
      about: "VectorAI ingests high-fidelity job data feeds from across the globe.",
      culture: ["data-first", "hybrid"],
      salary: "$105k-$135k",
    },
    {
      name: "PocketHire",
      logo: "images/placeholder.svg",
      about: "PocketHire designs mobile-first hiring experiences loved by candidates.",
      culture: ["mobile-centric", "experimentation"],
      salary: "$85k-$110k",
    },
    {
      name: "SyncStream",
      logo: "images/placeholder.svg",
      about: "SyncStream keeps hiring teams in sync with realtime updates.",
      culture: ["systems thinking", "onsite collaboration"],
      salary: "$115k-$140k",
    },
    {
      name: "Uptime Guild",
      logo: "images/placeholder.svg",
      about: "Uptime Guild makes infrastructure resilient for hackathons and beyond.",
      culture: ["remote", "reliability-driven"],
      salary: "$100k-$130k",
    },
    {
      name: "Insight Orbit",
      logo: "images/placeholder.svg",
      about: "Insight Orbit transforms candidate data into actionable insights.",
      culture: ["data storytelling", "hybrid"],
      salary: "$95k-$120k",
    },
  ];

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    activateNav(page);
    Promise.all([loadJobs(), loadCompanies(), loadSkills()]).finally(() => {
      initPage(page);
    });
  });

  function initPage(page) {
    switch (page) {
      case "index":
        initLoginPage();
        break;
      case "qna":
        initQnaPage();
        break;
      case "resume":
        initResumePage();
        break;
      case "swipe":
        initSwipePage();
        break;
      case "company":
        initCompanyPage();
        break;
      case "profile":
        initProfilePage();
        break;
      case "search":
        initSearchPage();
        break;
      default:
        break;
    }
  }

  function activateNav(page) {
    document.querySelectorAll(".bottom-nav a").forEach((link) => {
      if (link.dataset.page === page) {
        link.classList.add("active");
      }
    });
  }

  function initLoginPage() {
    const form = document.querySelector(selectors.loginForm);
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = form.querySelector('input[name="email"]').value.trim();
      const password = form.querySelector('input[name="password"]').value.trim();
      if (!email || !password) {
        alert("Enter email and password to continue.");
        return;
      }
      localStorage.setItem(STORAGE_KEYS.token, `token-${Date.now()}`);
      const profile = getProfile() || {
        email,
        name: email.split("@")[0],
        resumeUploaded: false,
        createdAt: new Date().toISOString(),
      };
      profile.email = email;
      saveProfile(profile);
      window.location.href = "qna.html";
    });
  }

  function initQnaPage() {
    const form = document.querySelector(selectors.qnaForm);
    if (!form) return;
    const stored = getJSON(STORAGE_KEYS.qna) || {};
    if (!stored.preferredEnvironment && stored.preferredLocation) {
      stored.preferredEnvironment = stored.preferredLocation;
    }
    const presetSkills = Array.isArray(stored.preferredSkills) ? stored.preferredSkills : [];
    renderPreferredSkills(presetSkills);
    form.querySelectorAll("[data-question]").forEach((input) => {
      const key = input.dataset.question;
      const storedValue = stored[key];
      if (input.type === "checkbox") {
        const storedArray = Array.isArray(storedValue)
          ? storedValue.map((value) => String(value).toLowerCase())
          : [];
        const isActive = storedArray.includes(input.value.toLowerCase());
        input.checked = isActive;
        toggleChipActive(input, isActive);
      } else if (input.type === "radio") {
        const isActive = normalizeString(storedValue || "") === normalizeString(input.value);
        input.checked = isActive;
        toggleChipActive(input, isActive);
      } else {
        input.value = storedValue || "";
      }
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const answers = {};
      form.querySelectorAll("[data-question]").forEach((input) => {
        const key = input.dataset.question;
        if (input.type === "checkbox") {
          answers[key] = answers[key] || [];
          if (input.checked) answers[key].push(input.value);
        } else {
          answers[key] = input.value.trim();
        }
      });
      if (Array.isArray(answers.preferredSkills)) {
        answers.preferredSkills = answers.preferredSkills.slice(0, MAX_SKILL_SELECTION);
      }
      setJSON(STORAGE_KEYS.qna, answers);
      window.location.href = "resume.html";
    });
    form.querySelectorAll(".chip input").forEach((input) => {
      input.addEventListener("change", () => {
        if (input.type === "radio") {
          input
            .closest(".chip-group")
            .querySelectorAll(".chip")
            .forEach((chip) => chip.classList.remove("active"));
        }
        if (input.dataset.question === "preferredSkills" && input.checked) {
          const selected = form.querySelectorAll('input[data-question="preferredSkills"]:checked').length;
          if (selected > MAX_SKILL_SELECTION) {
            input.checked = false;
            toggleChipActive(input, false);
            alert(`Select up to ${MAX_SKILL_SELECTION} skills.`);
            return;
          }
        }
        toggleChipActive(input, input.checked);
      });
    });
  }

  function initResumePage() {
    const form = document.querySelector(selectors.resumeForm);
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fileInput = form.querySelector('input[type="file"]');
      const file = fileInput.files[0];
      if (!file) {
        alert("Upload your resume PDF to continue.");
        return;
      }
      const simulatedSkills = simulateSkillExtraction(file.name);
      setJSON(STORAGE_KEYS.resumeSkills, simulatedSkills);
      const profile = getProfile() || {};
      profile.resumeUploaded = true;
      profile.resumeFilename = file.name;
      profile.skills = simulatedSkills;
      saveProfile(profile);
      alert("Resume processed. Skills extracted!");
      window.location.href = "swipe.html";
    });
  }

  function initSwipePage() {
    const container = document.querySelector(selectors.swipeContainer);
    if (!container) return;
    ensureCollections();
    const jobScores = rankJobs();
    state.swipeScores = jobScores;
    state.swipeIndex = 0;
    renderSwipeCard();
  }

  function initCompanyPage() {
    const params = new URLSearchParams(window.location.search);
    const jobId = parseInt(params.get("jobId"), 10);
    if (!jobId) return;
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    const company = state.companies[job.company] || {};
    document.querySelector("#company-name").textContent = job.company;
    document.querySelector("#company-role").textContent = job.title;
    document.querySelector("#company-about").textContent = company.about || job.description;
    document.querySelector("#company-salary").textContent = job.salary_range || company.salary || "Not shared";
    const metaParts = [];
    if (job.metadata?.level) metaParts.push(`${titleCase(job.metadata.level)} level`);
    if (job.metadata?.focus) metaParts.push(`${titleCase(job.metadata.focus)} focus`);
    if (job.metadata?.workStyle) metaParts.push(`${titleCase(job.metadata.workStyle)}`);
    const metaEl = document.querySelector("#company-meta");
    if (metaEl) {
      metaEl.textContent = metaParts.join(" • ") || "Not specified";
    }
    const skillsList = document.querySelector("#company-skills");
    skillsList.innerHTML = "";
    job.skills.forEach((skill) => {
      const li = document.createElement("span");
      li.className = "tag";
      li.textContent = skill;
      skillsList.appendChild(li);
    });
    document.querySelector("[data-apply-job]").addEventListener("click", () => {
      saveApplication(job.id, "Applied via company page");
      alert("Application recorded!");
    });
    document.querySelector("[data-back-to-swipe]").addEventListener("click", () => {
      window.location.href = "swipe.html";
    });
  }

  function initProfilePage() {
    ensureCollections();
    const profile = getProfile() || {};
    document.querySelector("#profile-email").textContent = profile.email || "unknown@jobtinder.ai";
    document.querySelector("#profile-name").textContent = profile.name || "Job Seeker";
    document.querySelector("#profile-resume").textContent = profile.resumeFilename || "No resume uploaded";
    const skillList = document.querySelector(selectors.skillList);
    skillList.innerHTML = "";
    (profile.skills || []).forEach((skill) => {
      const li = document.createElement("span");
      li.className = "tag";
      li.textContent = skill;
      skillList.appendChild(li);
    });
    renderStorageList(STORAGE_KEYS.wishlist, selectors.wishlistList, "Wishlist is empty.");
    renderStorageList(STORAGE_KEYS.disliked, selectors.dislikedList, "No dislikes yet.");
    renderApplications();
  }

  function initSearchPage() {
    const form = document.querySelector(selectors.searchForm);
    if (!form) return;
    const results = document.querySelector(selectors.searchResults);
    renderSearchResults(state.jobs);
    form.addEventListener("input", () => {
      const title = form.querySelector('input[name="title"]').value.toLowerCase();
      const skill = form.querySelector('input[name="skill"]').value.toLowerCase();
      const company = form.querySelector('input[name="company"]').value.toLowerCase();
      const filtered = state.jobs.filter((job) => {
        const titleMatch = job.title.toLowerCase().includes(title);
        const skillMatch = !skill || job.skills.some((s) => s.toLowerCase().includes(skill));
        const companyMatch = job.company.toLowerCase().includes(company);
        return titleMatch && skillMatch && companyMatch;
      });
      renderSearchResults(filtered);
    });
  }

  function setupSwipeActions() {
    document.querySelectorAll(selectors.swipeButtons).forEach((button) => {
      button.addEventListener("click", () => {
        handleSwipe(button.dataset.swipe);
      });
    });
    const quickApplyBtn = document.querySelector(selectors.quickApplyButton);
    if (quickApplyBtn) {
      quickApplyBtn.addEventListener("click", showApplyModal);
    }
    const companyLink = document.querySelector(selectors.companyLink);
    if (companyLink) {
      companyLink.addEventListener("click", () => {
        if (state.currentJob) {
          window.location.href = `company.html?jobId=${state.currentJob.id}`;
        }
      });
    }
    const applyForm = document.querySelector(selectors.applyForm);
    const modal = document.querySelector(selectors.applyModal);
    if (applyForm && modal) {
      applyForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const message = applyForm.querySelector("textarea").value;
        if (state.currentJob) {
          saveApplication(state.currentJob.id, message);
        }
        applyForm.reset();
        modal.classList.remove("visible");
        alert("Application saved locally!");
      });
      modal.addEventListener("click", (event) => {
        if (event.target === modal) {
          modal.classList.remove("visible");
        }
      });
    }
  }

  function handleSwipe(direction, options = {}) {
    if (!state.currentJob) return;
    const { skipAnimation = false } = options;
    const card = document.querySelector(selectors.swipeCard);
    if (card && !skipAnimation) {
      card.classList.remove("animate-like", "animate-dislike");
      card.offsetWidth;
      card.classList.add(direction === "like" ? "animate-like" : "animate-dislike");
    }
    if (direction === "like") {
      pushUnique(STORAGE_KEYS.wishlist, state.currentJob.id);
    } else {
      pushUnique(STORAGE_KEYS.disliked, state.currentJob.id);
    }
    setTimeout(() => {
      state.swipeIndex += 1;
      renderSwipeCard();
    }, 350);
  }

  function renderSwipeCard() {
    const container = document.querySelector(selectors.swipeContainer);
    if (!container) return;
    if (state.swipeIndex >= state.swipeScores.length) {
      container.innerHTML = `
        <div class="glass-card">
          <h2>You're all caught up 🎉</h2>
          <p>Check back later after ingestion pulls more jobs.</p>
          <button class="btn btn-primary" id="restart-swipe">Restart</button>
        </div>
      `;
      const restart = document.querySelector("#restart-swipe");
      restart?.addEventListener("click", () => {
        state.swipeIndex = 0;
        renderSwipeCard();
      });
      return;
    }
    const score = state.swipeScores[state.swipeIndex];
    const job = state.jobs.find((j) => j.id === score.job_id);
    if (!job) return;
    state.currentJob = job;
    const candidateSkills = (getJSON(STORAGE_KEYS.resumeSkills) || []).map((skill) => skill.toLowerCase());
    const matched = score.matched_skills;
    const metaTags = [];
    if (job.metadata?.level) metaTags.push(`<span class="tag">${titleCase(job.metadata.level)} level</span>`);
    if (job.metadata?.focus) metaTags.push(`<span class="tag">${titleCase(job.metadata.focus)} focus</span>`);
    if (job.metadata?.workStyle) metaTags.push(`<span class="tag">${titleCase(job.metadata.workStyle)}</span>`);
    const metaHtml = metaTags.length ? `<div class="meta-tags">${metaTags.join("")}</div>` : "";
    const skillHtml = job.skills
      .map((skill) => {
        const lowerSkill = skill.toLowerCase();
        const hasSkill = matched.includes(lowerSkill) || candidateSkills.includes(lowerSkill);
        return `<div class="skill ${hasSkill ? "has" : "missing"}">${hasSkill ? "✓" : "✗"} ${skill}</div>`;
      })
      .join("");
    container.innerHTML = `
      <div class="swipe-card">
        <div class="swipe-header">
          <h2>${job.title}</h2>
          <p>${job.company} • ${job.location || "Remote friendly"}</p>
        </div>
        <div class="match-stats">
          <p>Match Score: ${(score.composite_score * 100).toFixed(0)}%</p>
          <p>Skills Fit: ${(score.overlap_score * 100).toFixed(0)}%</p>
        </div>
        ${metaHtml}
        <p>${job.description}</p>
        <div class="skills">${skillHtml}</div>
        <div class="swipe-actions">
          <button class="btn btn-outline" data-swipe="dislike">Dislike</button>
          <button class="btn btn-primary" data-quick-apply>Quick Apply</button>
          <button class="btn btn-outline" data-company-link>Company</button>
          <button class="btn btn-outline" data-swipe="like">Like</button>
        </div>
      </div>
      <div class="modal" id="apply-modal">
        <div class="modal-content">
          <h3>Quick Apply</h3>
          <form id="apply-form">
            <div class="input-group">
              <label for="apply-message">Message</label>
              <textarea id="apply-message" class="input-control" rows="4" placeholder="Tell recruiters why you're a fit"></textarea>
            </div>
            <div class="swipe-actions">
              <button class="btn btn-outline" type="button" id="apply-cancel">Cancel</button>
              <button class="btn btn-primary" type="submit">Submit</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.querySelector("#apply-cancel")?.addEventListener("click", () => {
      document.querySelector(selectors.applyModal)?.classList.remove("visible");
    });
    const cardElement = container.querySelector(selectors.swipeCard);
    if (cardElement) {
      setupSwipeInteractions(cardElement);
    }
    setupSwipeActions();
  }

  function renderPreferredSkills(selectedSkills = []) {
    const container = document.querySelector(selectors.preferredSkillsContainer);
    if (!container) return;
    container.innerHTML = "";
    const selectedSet = new Set(selectedSkills.map((skill) => normalizeString(skill)));
    const fallbackSkills = [
      "Python",
      "Django",
      "JavaScript",
      "TypeScript",
      "CSS",
      "HTML",
      "React",
      "PostgreSQL",
      "Redis",
      "Celery",
      "Data Analysis",
      "Machine Learning",
      "UI Design",
      "Product Thinking",
      "DevOps",
      "Cloud",
      "API Design",
      "Testing Automation",
    ];
    const pool = (state.skills.length ? state.skills : fallbackSkills).slice(0, 18);
    pool.forEach((skill) => {
      const label = document.createElement("label");
      label.className = "chip";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.hidden = true;
      input.dataset.question = "preferredSkills";
      input.value = skill;
      const isSelected = selectedSet.has(normalizeString(skill));
      if (isSelected) {
        input.checked = true;
        label.classList.add("active");
      }
      label.appendChild(input);
      label.append(skill);
      container.appendChild(label);
    });
  }

  function setupSwipeInteractions(card) {
    let startX = 0;
    let currentX = 0;
    let dragging = false;
    let activePointerId = null;

    card.style.touchAction = "pan-y";
    card.style.cursor = "grab";

    const resetCard = () => {
      card.style.transition = "transform 0.25s ease, opacity 0.25s ease";
      card.style.transform = "";
      card.style.opacity = "";
    };

    card.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") || event.target.closest("a") || event.target.closest("textarea")) {
        dragging = false;
        activePointerId = null;
        return;
      }
      activePointerId = event.pointerId;
      dragging = true;
      startX = event.clientX ?? event.pageX ?? 0;
      currentX = 0;
      card.style.transition = "none";
      card.style.cursor = "grabbing";
      card.setPointerCapture?.(activePointerId);
      event.preventDefault();
    });

    card.addEventListener("pointermove", (event) => {
      if (!dragging || event.pointerId !== activePointerId) return;
      currentX = (event.clientX ?? event.pageX ?? 0) - startX;
      card.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.05}deg)`;
      card.style.opacity = `${Math.max(1 - Math.abs(currentX) / 280, 0.55)}`;
    });

    const endDrag = (event) => {
      if (!dragging || event.pointerId !== activePointerId) return;
      dragging = false;
      card.releasePointerCapture?.(activePointerId);
      card.style.transition = "transform 0.25s ease, opacity 0.25s ease";
      if (Math.abs(currentX) > SWIPE_THRESHOLD) {
        const direction = currentX > 0 ? "like" : "dislike";
        card.style.transform = `translateX(${currentX > 0 ? 340 : -340}px) rotate(${currentX > 0 ? 12 : -12}deg)`;
        card.style.opacity = "0";
        setTimeout(() => handleSwipe(direction, { skipAnimation: true }), 150);
      } else {
        resetCard();
      }
      card.style.cursor = "grab";
      activePointerId = null;
    };

    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);
    card.addEventListener("pointerleave", endDrag);
  }

  function showApplyModal() {
    const modal = document.querySelector(selectors.applyModal);
    if (!modal) return;
    modal.classList.add("visible");
  }

  function simulateSkillExtraction(filename) {
    const baseSkills = ["communication", "teamwork", "problem solving"];
    const specializationMap = [
      { key: "python", skills: ["python", "django", "rest api"] },
      { key: "frontend", skills: ["javascript", "css", "html", "animations"] },
      { key: "data", skills: ["sql", "etl", "airflow"] },
      { key: "design", skills: ["figma", "ui design", "prototyping"] },
      { key: "devops", skills: ["docker", "kubernetes", "ci/cd", "monitoring"] },
      { key: "stack", skills: ["javascript", "python", "postgresql", "css"] },
    ];
    const lower = filename.toLowerCase();
    specializationMap.forEach((entry) => {
      if (lower.includes(entry.key)) {
        baseSkills.push(...entry.skills);
      }
    });
    return Array.from(new Set(baseSkills));
  }

  function ensureCollections() {
    [STORAGE_KEYS.wishlist, STORAGE_KEYS.disliked, STORAGE_KEYS.applications].forEach((key) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify([]));
      }
    });
  }

  function pushUnique(key, value) {
    const arr = getJSON(key) || [];
    if (!arr.includes(value)) {
      arr.push(value);
      setJSON(key, arr);
    }
  }

  function saveApplication(jobId, message) {
    const applications = getJSON(STORAGE_KEYS.applications) || [];
    applications.push({
      jobId,
      message,
      candidateEmail: getProfile()?.email || "candidate@example.com",
      timestamp: new Date().toISOString(),
    });
    setJSON(STORAGE_KEYS.applications, applications);
  }

  function renderStorageList(key, selector, emptyMessage) {
    const container = document.querySelector(selector);
    if (!container) return;
    container.innerHTML = "";
    const ids = getJSON(key) || [];
    if (!ids.length) {
      container.innerHTML = `<p>${emptyMessage}</p>`;
      return;
    }
    ids.forEach((id) => {
      const job = state.jobs.find((j) => j.id === id);
      if (!job) return;
      const div = document.createElement("div");
      div.className = "list-item";
      div.innerHTML = `
        <strong>${job.title}</strong>
        <p>${job.company}</p>
        <span class="tag">${job.location || "Remote"}</span>
      `;
      container.appendChild(div);
    });
  }

  function renderApplications() {
    const container = document.querySelector(selectors.applicationsList);
    if (!container) return;
    container.innerHTML = "";
    const applications = getJSON(STORAGE_KEYS.applications) || [];
    if (!applications.length) {
      container.innerHTML = "<p>No applications yet. Start swiping!</p>";
      return;
    }
    applications
      .slice()
      .reverse()
      .forEach((app) => {
        const job = state.jobs.find((j) => j.id === app.jobId);
        const div = document.createElement("div");
        div.className = "list-item";
        div.innerHTML = `
          <strong>${job ? job.title : "Unknown role"}</strong>
          <p>${job ? job.company : ""}</p>
          <p>${app.message || "Applied with Quick Apply"}</p>
          <small>${new Date(app.timestamp).toLocaleString()}</small>
        `;
        container.appendChild(div);
      });
  }

  function renderSearchResults(jobs) {
    const container = document.querySelector(selectors.searchResults);
    if (!container) return;
    container.innerHTML = "";
    if (!jobs.length) {
      container.innerHTML = "<p>No jobs match your filters.</p>";
      return;
    }
    jobs.forEach((job) => {
      const card = document.createElement("div");
      card.className = "list-item";
      card.innerHTML = `
        <h3>${job.title}</h3>
        <p>${job.company} — ${job.location || "Remote"}</p>
        <p>${job.description}</p>
        <div>${job.skills.map((skill) => `<span class="tag">${skill}</span>`).join("")}</div>
        <a href="company.html?jobId=${job.id}" class="btn btn-text">View Company</a>
      `;
      container.appendChild(card);
    });
  }

  function rankJobs() {
    const qna = getJSON(STORAGE_KEYS.qna) || {};
    const resumeSkills = (getJSON(STORAGE_KEYS.resumeSkills) || []).map((skill) => normalizeString(skill));
    const resumeSkillSet = new Set(resumeSkills);
    const preferredSkills = Array.isArray(qna.preferredSkills)
      ? qna.preferredSkills.map((skill) => normalizeString(skill))
      : [];
    const preferredSkillsDivider = Math.min(preferredSkills.length || 1, MAX_SKILL_SELECTION);
    const desiredFocus = normalizeString(qna.roleFocus || "");
    const desiredJobLevel = normalizeString(qna.jobLevel || "");
    const envRaw = qna.preferredEnvironment ?? qna.preferredLocation ?? [];
    const envArray = Array.isArray(envRaw) ? envRaw.slice() : envRaw ? [envRaw] : [];
    if (qna.workStyle) {
      envArray.push(qna.workStyle);
    }
    const desiredEnvironments = new Set(envArray.filter(Boolean).map((value) => normalizeWorkStyle(value)));
    const goalTokens =
      typeof qna.careerGoal === "string"
        ? normalizeString(qna.careerGoal)
            .split(/\s+/)
            .filter((token) => token.length > 3)
        : [];

    const results = state.jobs.map((job) => {
      const jobSkillsLower = job.skills.map((skill) => normalizeString(skill));
      const resumeMatches = job.skills.filter((skill) => resumeSkillSet.has(normalizeString(skill)));
      const resumeMatchLower = resumeMatches.map((skill) => normalizeString(skill));
      const skillOverlap = resumeMatches.length / Math.max(job.skills.length, 1);

      let qnaScore = 0;
      let preferredMatches = [];

      if (desiredEnvironments.size) {
        const jobStyle = normalizeWorkStyle(job.metadata?.workStyle || job.location);
        if (jobStyle) {
          if (desiredEnvironments.has(jobStyle) || (desiredEnvironments.has("remote") && jobStyle !== "onsite")) {
            qnaScore += 0.4;
          }
        }
      }

      if (preferredSkills.length) {
        preferredMatches = jobSkillsLower.filter((skill) => preferredSkills.includes(skill));
        if (preferredMatches.length) {
          const ratio = preferredMatches.length / preferredSkillsDivider;
          qnaScore += Math.min(ratio, 1) * 0.4;
        }
      }

      if (desiredFocus && job.metadata?.focus) {
        if (normalizeString(job.metadata.focus) === desiredFocus) {
          qnaScore += 0.15;
        }
      }

      if (desiredJobLevel && job.metadata?.level) {
        if (normalizeString(job.metadata.level) === desiredJobLevel) {
          qnaScore += 0.15;
        }
      }

      if (goalTokens.length) {
        const description = normalizeString(job.description);
        if (goalTokens.some((token) => description.includes(token))) {
          qnaScore += 0.1;
        }
      }

      qnaScore = Math.min(qnaScore, 1);
      const composite = Number((skillOverlap * 0.6 + qnaScore * 0.4).toFixed(4));
      const matchedSkillsSet = new Set([...resumeMatchLower, ...preferredMatches]);
      const missingSkills = job.skills.filter((skill) => !resumeSkillSet.has(normalizeString(skill)));

      return {
        job_id: job.id,
        candidate_id: 1,
        overlap_score: Number(skillOverlap.toFixed(4)),
        questionnaire_score: Number(qnaScore.toFixed(4)),
        composite_score: composite,
        matched_skills: Array.from(matchedSkillsSet),
        missing_skills,
      };
    });
    return results.sort((a, b) => b.composite_score - a.composite_score);
  }

  async function loadJobs() {
    if (state.jobs.length) return state.jobs;
    try {
      const response = await fetch(new URL("./data/jobs.json", window.location.href).toString(), {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Failed to load jobs.json (${response.status})`);
      }
      const json = await response.json();
      if (!Array.isArray(json) || !json.length) {
        throw new Error("jobs.json returned empty dataset");
      }
      state.jobs = json.map((job, index) => ({ id: index + 1, ...job }));
    } catch (error) {
      console.error("Falling back to bundled jobs dataset:", error);
      state.jobs = FALLBACK_JOBS.map((job, index) => ({ id: index + 1, ...job }));
    }
    return state.jobs;
  }

  async function loadCompanies() {
    if (Object.keys(state.companies).length) return state.companies;
    try {
      const response = await fetch(new URL("./data/companies.json", window.location.href).toString(), {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Failed to load companies.json (${response.status})`);
      }
      const list = await response.json();
      if (!Array.isArray(list) || !list.length) {
        throw new Error("companies.json returned empty dataset");
      }
      state.companies = list.reduce((acc, item) => {
        acc[item.name] = item;
        return acc;
      }, {});
    } catch (error) {
      console.error("Falling back to bundled companies dataset:", error);
      state.companies = FALLBACK_COMPANIES.reduce((acc, item, index) => {
        acc[item.name] = { ...item, id: index + 1 };
        return acc;
      }, {});
    }
    return state.companies;
  }

  async function loadSkills() {
    if (state.skills.length) return state.skills;
    try {
      const response = await fetch(new URL("./data/skills.json", window.location.href).toString(), {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Failed to load skills.json (${response.status})`);
      }
      const list = await response.json();
      if (!Array.isArray(list) || !list.length) {
        throw new Error("skills.json returned empty dataset");
      }
      state.skills = list;
    } catch (error) {
      console.warn("Falling back to default skills dataset:", error);
      state.skills = [
        "Python",
        "Django",
        "REST API",
        "JavaScript",
        "TypeScript",
        "CSS",
        "HTML",
        "Animations",
        "PostgreSQL",
        "Redis",
        "Celery",
        "TensorFlow",
        "Product Thinking",
        "Airflow",
        "Kafka",
        "SQL",
        "UX Research",
        "Figma",
        "Prototyping",
        "Docker",
        "Kubernetes",
        "CI/CD",
        "Monitoring",
        "Pandas",
        "Data Visualization",
        "Machine Learning",
        "UI Design",
        "DevOps",
        "Cloud",
      ];
    }
    return state.skills;
  }

  function getJSON(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.warn("Failed to parse storage key", key);
      return null;
    }
  }

  function setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getProfile() {
    return getJSON(STORAGE_KEYS.profile);
  }

  function saveProfile(profile) {
    setJSON(STORAGE_KEYS.profile, profile);
  }

  function normalizeString(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
  }

  function normalizeWorkStyle(value) {
    const normalized = normalizeString(value);
    if (!normalized) return "";
    if (normalized.includes("remote")) return "remote";
    if (normalized.includes("hybrid") || normalized.includes("flex")) return "hybrid";
    if (normalized.includes("onsite") || normalized.includes("on-site") || normalized.includes("office")) return "onsite";
    return normalized;
  }

  function titleCase(value) {
    const normalized = normalizeString(value);
    if (!normalized) return "";
    return normalized
      .split(/[\s_-]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  function toggleChipActive(input, isActive) {
    if (!input.parentElement?.classList.contains("chip")) return;
    if (isActive) {
      input.parentElement.classList.add("active");
    } else {
      input.parentElement.classList.remove("active");
    }
  }
})();

