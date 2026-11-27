const projectGrid = document.querySelector("#project-grid");
const filterButtons = document.querySelectorAll(".filter-button");
let allProjects = [];

function renderProjects(filter = "all") {
  if (!projectGrid) return;
  const visible = filter === "all"
    ? allProjects
    : allProjects.filter(project => project.category === filter);

  if (!visible.length) {
    projectGrid.innerHTML = '<p class="loading-note">No projects in this category yet.</p>';
    return;
  }

  projectGrid.innerHTML = visible.map(project => `
    <article class="project-card">
      <div class="project-meta"><span>${escapeHtml(project.category)}</span><span>${escapeHtml(project.type)}</span></div>
      <h3>${escapeHtml(project.title)}</h3>
      <p>${escapeHtml(project.summary)}</p>
      <div class="project-tags">${project.technologies.map(item => `<span>${escapeHtml(item)}</span>`).join("")}</div>
      ${project.link ? `<a class="project-link" href="${escapeHtml(project.link)}" target="_blank" rel="noopener noreferrer">Visit project ↗</a>` : ""}
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

async function loadProjects() {
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("Could not load projects");
    const data = await response.json();
    allProjects = data.projects || [];
    renderProjects();
  } catch (error) {
    projectGrid.innerHTML = '<p class="loading-note">Projects could not be loaded. Please refresh the page.</p>';
  }
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderProjects(button.dataset.filter);
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
form?.addEventListener("submit", async event => {
  event.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  formStatus.textContent = "Sending…";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to send your message.");
    form.reset();
    formStatus.textContent = result.message;
  } catch (error) {
    formStatus.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
loadProjects();
