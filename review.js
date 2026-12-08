const printButton = document.querySelector("#print-review");
const reviewDetails = [...document.querySelectorAll(".qa-item")];
const printOpenState = new Map();

printButton?.addEventListener("click", () => window.print());

window.addEventListener("beforeprint", () => {
  reviewDetails.forEach((item) => {
    printOpenState.set(item, item.open);
    item.open = true;
  });
});

window.addEventListener("afterprint", () => {
  reviewDetails.forEach((item) => {
    item.open = Boolean(printOpenState.get(item));
  });
  printOpenState.clear();
});

const quizForm = document.querySelector("#quiz-form");
const quizResult = document.querySelector("#quiz-result");
const quizQuestions = [...document.querySelectorAll(".quiz-question")];

function resetQuizState() {
  quizQuestions.forEach((question) => {
    question.classList.remove("is-correct", "is-wrong");
    const explanation = question.querySelector(".quiz-explanation");
    if (explanation) explanation.hidden = true;
  });

  if (quizResult) {
    quizResult.textContent = "尚未提交。建议先完成全部 10 题。";
    quizResult.classList.remove("is-complete");
  }
}

quizForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const unanswered = quizQuestions.filter(
    (question) => !question.querySelector("input:checked")
  ).length;

  if (unanswered) {
    quizResult.textContent = `还有 ${unanswered} 题未作答，请完成后再次提交。`;
    quizResult.classList.remove("is-complete");
    return;
  }

  let score = 0;

  quizQuestions.forEach((question) => {
    const selected = question.querySelector("input:checked");
    const isCorrect = selected?.value === question.dataset.answer;
    question.classList.toggle("is-correct", Boolean(isCorrect));
    question.classList.toggle("is-wrong", !isCorrect);
    const explanation = question.querySelector(".quiz-explanation");
    if (explanation) explanation.hidden = false;
    if (isCorrect) score += 1;
  });

  const feedback =
    score >= 9
      ? "掌握扎实。最后回看错题和易混概念即可。"
      : score >= 7
        ? "基础已过关。建议重点补易混点和作业复述。"
        : "先回到知识地图重新梳理，再从高频问答开始复习。";

  quizResult.textContent = `得分：${score} / ${quizQuestions.length}。${feedback}`;
  quizResult.classList.add("is-complete");
});

quizForm?.addEventListener("reset", () => {
  window.setTimeout(resetQuizState, 0);
});

const reviewTasks = [...document.querySelectorAll("[data-review-task]")];
const reviewTaskCount = document.querySelector("#review-task-count");
const reviewTaskProgress = document.querySelector("#review-task-progress-bar");
const reviewTaskContainer = document.querySelector(".final-check-card .task-progress");
const reviewReadyMessage = document.querySelector("#review-ready-message");
const reviewStorageKey = "course-review-tasks-v2";

function getSavedReviewTasks() {
  try {
    return JSON.parse(localStorage.getItem(reviewStorageKey) || "{}");
  } catch {
    return {};
  }
}

function updateReviewProgress() {
  if (!reviewTasks.length) return;
  const completed = reviewTasks.filter((item) => item.checked).length;
  if (reviewTaskCount) reviewTaskCount.textContent = `${completed} / ${reviewTasks.length}`;
  if (reviewTaskProgress) reviewTaskProgress.style.width = `${(completed / reviewTasks.length) * 100}%`;
  reviewTaskContainer?.setAttribute("aria-valuenow", String(completed));

  if (reviewReadyMessage) {
    reviewReadyMessage.textContent =
      completed === reviewTasks.length
        ? "全部完成。可以再做一轮自测，然后安心上考场。"
        : `还有 ${reviewTasks.length - completed} 项待完成，优先处理没有把握的项目。`;
  }
}

const savedReviewTasks = getSavedReviewTasks();

reviewTasks.forEach((item) => {
  item.checked = Boolean(savedReviewTasks[item.dataset.reviewTask]);
  item.addEventListener("change", () => {
    savedReviewTasks[item.dataset.reviewTask] = item.checked;
    localStorage.setItem(reviewStorageKey, JSON.stringify(savedReviewTasks));
    updateReviewProgress();
  });
});

updateReviewProgress();
