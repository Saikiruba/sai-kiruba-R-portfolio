/* 1. Typewriter Role Animation */
const roles = [
  "M.Sc. Computer Science Student",
  "Front-End Web Developer",
  "Python & C Enthusiast",
  "Junior Grade English Typist",
];

const typewriterEl = document.getElementById("typewriterText");
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function runTypewriter() {
  if (!typewriterEl) return;
  const currentRole = roles[roleIndex];

  if (!isDeleting) {
    charIndex += 1;
    typewriterEl.textContent = currentRole.slice(0, charIndex);
    if (charIndex === currentRole.length) {
      isDeleting = true;
      setTimeout(runTypewriter, 1500);
      return;
    }
    setTimeout(runTypewriter, 75);
  } else {
    charIndex -= 1;
    typewriterEl.textContent = currentRole.slice(0, charIndex);
    if (charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(runTypewriter, 320);
      return;
    }
    setTimeout(runTypewriter, 40);
  }
}

/* 2. Scroll Reveal Animation */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* 3. Load Skills & Project Cards from FastAPI */
async function loadPortfolioData() {
  try {
    const res = await fetch("/api/profile");
    const data = await res.json();

    const skillsGrid = document.getElementById("skills-grid");
    if (skillsGrid && Array.isArray(data.skills)) {
      skillsGrid.innerHTML = data.skills
        .map(
          (s) => `
        <div class="skill-item glass-card">
          <div class="skill-top">
            <div class="skill-name-wrap">
              <span class="skill-badge" style="background:${s.color}; color:${s.text || "#fff"}">${s.badge}</span>
              <span>${s.name}</span>
            </div>
            <span>${s.level}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${s.level}%"></div>
          </div>
        </div>`
        )
        .join("");
    }

    const projectsGrid = document.getElementById("projects-grid");
    if (projectsGrid && Array.isArray(data.projects)) {
      projectsGrid.innerHTML = data.projects
        .map(
          (p) => `
        <article class="project-card glass-card">
          <div>
            <div class="project-num">${p.num}</div>
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
          </div>
          <a href="${p.link}" class="project-link" ${p.link.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>
            View Project &#8594;
          </a>
        </article>`
        )
        .join("");
    }
  } catch (err) {
    console.error("Failed to load profile from FastAPI:", err);
  }
}

/* 4. Contact Modal & Form Submission */
const modal = document.getElementById("contactModal");
const openBtn = document.getElementById("openContactBtn");
const closeBtn = document.getElementById("closeContactBtn");
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

openBtn.addEventListener("click", () => {
  modal.hidden = false;
  statusEl.textContent = "";
});

closeBtn.addEventListener("click", () => {
  modal.hidden = true;
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.hidden = true;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Sending...";

  const payload = {
    name: document.getElementById("senderName").value.trim(),
    email: document.getElementById("senderEmail").value.trim(),
    subject: document.getElementById("senderSubject").value.trim(),
    message: document.getElementById("senderMessage").value.trim(),
  };

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    statusEl.textContent = res.ok ? result.message : "Could not send message.";
    if (res.ok) form.reset();
  } catch {
    statusEl.textContent = "Backend connection failed. Make sure FastAPI is running.";
  }
});

runTypewriter();
initScrollReveal();
loadPortfolioData();