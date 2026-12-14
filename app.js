const accessScreen = document.querySelector("#access-screen");
const portal = document.querySelector("#portal");
const inviteForm = document.querySelector("#invite-form");
const inviteCodeInput = document.querySelector("#invite-code");
const inviteStatus = document.querySelector("#invite-status");
const inviteExpiry = document.querySelector("#invite-expiry");
const count = document.querySelector("#character-count");
const queryInput = document.querySelector("#research-query");
const imageInput = document.querySelector("#image-input");
const attachmentPreview = document.querySelector("#attachment-preview");
const attachmentImage = document.querySelector("#attachment-image");
const attachmentName = document.querySelector("#attachment-name");
const findingsContent = document.querySelector("#findings-content");
const readFindingsButton = document.querySelector("#read-findings");

const INVITE_WINDOW_KEY = "hzm-invite-window-start";
const INVITE_WINDOW_DAYS = 90;
const INVITE_CODE = "1979free";
let selectedPlan = "yearly";
let attachedImageUrl = null;
let currentFindings = "";

function inviteWindow() {
  let startedAt = Number(localStorage.getItem(INVITE_WINDOW_KEY));
  if (!startedAt) {
    startedAt = Date.now();
    localStorage.setItem(INVITE_WINDOW_KEY, String(startedAt));
  }
  const expiresAt = startedAt + INVITE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return { expiresAt, expired: Date.now() >= expiresAt };
}

function initializeInviteWindow() {
  const { expiresAt, expired } = inviteWindow();
  if (expired) {
    inviteForm.classList.add("is-hidden");
    return;
  }
  const expiryDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(expiresAt);
  inviteExpiry.textContent = `Invitation access closes ${expiryDate}.`;
}

function showPortal() {
  accessScreen.classList.add("is-hidden");
  portal.classList.remove("is-hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

inviteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { expired } = inviteWindow();
  if (expired) {
    inviteForm.classList.add("is-hidden");
    return;
  }
  if (inviteCodeInput.value.trim().toLowerCase() !== INVITE_CODE) {
    inviteStatus.textContent = "That invitation code is not recognized. Please check it and try again.";
    inviteCodeInput.setAttribute("aria-invalid", "true");
    return;
  }
  inviteStatus.textContent = "";
  inviteCodeInput.removeAttribute("aria-invalid");
  showPortal();
});

document.querySelectorAll(".plan-option").forEach((option) => {
  option.addEventListener("click", () => {
    selectedPlan = option.dataset.plan;
    document.querySelectorAll(".plan-option").forEach((item) => {
      const selected = item === option;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    document.querySelector("#checkout-button").innerHTML =
      `Continue with ${selectedPlan} plan <span aria-hidden="true">↗</span>`;
    document.querySelector("#checkout-note").textContent =
      "Checkout is a preview only. Card payments are not connected.";
  });
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  document.querySelector("#checkout-note").textContent =
    `The $${selectedPlan === "monthly" ? "1/month" : "10/year"} plan is selected. Connect a payment provider to enable secure checkout.`;
});

document.querySelector("#lock-portal").addEventListener("click", () => {
  portal.classList.add("is-hidden");
  accessScreen.classList.remove("is-hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

queryInput.addEventListener("input", () => {
  count.textContent = queryInput.value.length.toLocaleString();
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    queryInput.value = button.dataset.prompt;
    queryInput.dispatchEvent(new Event("input"));
    queryInput.focus();
  });
});

document.querySelector("#attach-image").addEventListener("click", () => imageInput.click());
imageInput.addEventListener("change", () => {
  const file = imageInput.files && imageInput.files[0];
  if (!file) return;
  if (attachedImageUrl) URL.revokeObjectURL(attachedImageUrl);
  attachedImageUrl = URL.createObjectURL(file);
  attachmentImage.src = attachedImageUrl;
  attachmentName.textContent = file.name;
  attachmentPreview.classList.remove("is-hidden");
});

document.querySelector("#remove-attachment").addEventListener("click", () => {
  if (attachedImageUrl) URL.revokeObjectURL(attachedImageUrl);
  attachedImageUrl = null;
  imageInput.value = "";
  attachmentImage.removeAttribute("src");
  attachmentPreview.classList.add("is-hidden");
});

document.querySelector("#voice-input").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    window.alert("Voice input is not supported in this browser. Try a recent version of Chrome or Edge.");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = navigator.language || "en-US";
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    queryInput.value = `${queryInput.value}${queryInput.value ? " " : ""}${transcript}`;
    queryInput.dispatchEvent(new Event("input"));
  };
  recognition.onerror = (event) => {
    window.alert(`Voice input could not be completed: ${event.error}.`);
  };
  recognition.start();
});

document.querySelector("#launch-agent").addEventListener("click", () => {
  const query = queryInput.value.trim();
  if (!query) {
    queryInput.focus();
    queryInput.setCustomValidity("Enter a research question to continue.");
    queryInput.reportValidity();
    return;
  }
  queryInput.setCustomValidity("");
  const imageNote = attachedImageUrl
    ? " An image is attached, but this prototype cannot analyze uploaded files."
    : "";
  currentFindings = `Research question: ${query}. This is a sample brief to demonstrate the portal layout. Connect an AI research service to generate evidence-based answers, citations, supporting context, and open questions.${imageNote}`;
  findingsContent.innerHTML = `
    <article class="brief">
      <span class="sample-label">SAMPLE PREVIEW · NOT AI-GENERATED</span>
      <h3>Research brief</h3>
      <p><strong>Question:</strong> ${escapeHtml(query)}</p>
      <h4>Answer</h4>
      <p>This prototype does not connect to an AI agent, so it cannot produce or verify a research answer yet. When connected, this section can present a concise response to your question with clear supporting evidence.</p>
      <h4>Supporting context</h4>
      <p>For a trustworthy research brief, compare claims across primary sources, note the publication date and study limitations, and distinguish established findings from open hypotheses.</p>
      <h4>Questions for further investigation</h4>
      <ul><li>What primary studies or datasets directly address this question?</li><li>Where do recent reviews disagree, and what evidence explains the difference?</li></ul>
    </article>`;
  readFindingsButton.classList.remove("is-hidden");
});

readFindingsButton.addEventListener("click", () => {
  if (!currentFindings) return;
  if (!("speechSynthesis" in window)) {
    window.alert("Read-aloud is not supported in this browser.");
    return;
  }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(currentFindings));
});

document.querySelector("#generate-image").addEventListener("click", () => {
  const prompt = document.querySelector("#image-prompt").value.trim();
  if (!prompt) {
    document.querySelector("#image-prompt").focus();
    return;
  }
  const result = document.querySelector("#generated-image");
  result.replaceChildren();
  const label = document.createElement("span");
  label.textContent = `Image preview: ${prompt}`;
  result.append(label);
  result.classList.remove("is-hidden");
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

initializeInviteWindow();
