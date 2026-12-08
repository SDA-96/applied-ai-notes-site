const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const progressBar = document.querySelector("#reading-progress-bar");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateThemeButton() {
  if (!themeButton) return;
  const isDark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-label", isDark ? "切换浅色模式" : "切换深色模式");
  themeButton.setAttribute("aria-pressed", String(isDark));
}

themeButton?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  localStorage.setItem("course-notes-theme", nextTheme);
  updateThemeButton();
});

updateThemeButton();

function updateReadingProgress() {
  if (!progressBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}

window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);
updateReadingProgress();

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-24% 0px -62% 0px", threshold: 0 }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const checklist = [...document.querySelectorAll("[data-task]")];
const taskCount = document.querySelector("#task-count");
const taskProgress = document.querySelector("#task-progress-bar");
const taskProgressContainer = document.querySelector(".checklist-card .task-progress");
const taskStorageKey = "course-notes-tasks";

function getSavedTasks() {
  try {
    return JSON.parse(localStorage.getItem(taskStorageKey) || "{}");
  } catch {
    return {};
  }
}

function updateTaskProgress() {
  if (!checklist.length) return;
  const completed = checklist.filter((item) => item.checked).length;
  if (taskCount) taskCount.textContent = `${completed} / ${checklist.length}`;
  if (taskProgress) taskProgress.style.width = `${(completed / checklist.length) * 100}%`;
  taskProgressContainer?.setAttribute("aria-valuenow", String(completed));
}

const savedTasks = getSavedTasks();
checklist.forEach((item) => {
  item.checked = Boolean(savedTasks[item.dataset.task]);
  item.addEventListener("change", () => {
    savedTasks[item.dataset.task] = item.checked;
    localStorage.setItem(taskStorageKey, JSON.stringify(savedTasks));
    updateTaskProgress();
  });
});

updateTaskProgress();

const copyButton = document.querySelector("#copy-prompt");
const promptTemplate = document.querySelector("#prompt-template");
const copyStatus = document.querySelector("#copy-status");

copyButton?.addEventListener("click", async () => {
  const text = promptTemplate?.innerText || "";
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "已复制，可以粘贴到 Codex 中继续修改。";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(promptTemplate);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "已选中文本，请按 Ctrl+C 复制。";
  }
});

