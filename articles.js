// ======================================================================
// PUBLICATION ARTICLES | PROFESSIONAL PORTFOLIO JAVASCRIPT
// ======================================================================

// ======================================================================
// 1. PUBLICATION GALLERY DATA
// ======================================================================

const publicationImages = {
  // Newer and stronger publications appear first.
  // Arabic visuals remain in the same category, positioned after the newer English visuals.
  // Visually duplicated leadership images were removed:
  // 15-strategic-plan-board-visual.jpg
  // 17-executive-meeting-visual.jpg
  leadership: [
    "1798448498458-f973796e-20a8-49f4-b8c3-3f1b8c3f27cd-1.png",
    "12-governance-institutional-immunity.jpg",
    "1798280941158-1777902690171.jpg",
    "1798280504988-1778047915469.jpg",
    "1798139017733-09cddb07-6de1-43a6-b761-bd1134beaf7e.webp",
    "1798102822376-83299878-d7a2-4a74-91bf-617e6e201cc0.png",
    "1797952221184-e6d172a3-5c23-44d4-b893-43ee2f4408b1.png",
    "1797745048048-17434cc9-b255-4249-bcd9-70f8e9359f4f.png",
    "1797867666611-81446d2f-f947-478d-96e3-70222b1a2a10.png",
    "change-mangement.png",
    "advisory-consultancy.jpg",
    "aramco-skills.png",
    "budget-management-2.png",
    "budget-management.png",
    "18-executive-budget-management.jpg",
    "digital-chrisma.jpg",
    "experiences.jpg",
    "integrity.png",
    "raci.jpg",
    "auditing-case-study.png",
    "cnmt-auditing.png",
    "16-executive-meeting.jpg",
    "14-strategic-plan-board.jpg",
    "13-multitasking-fast-tracking.jpg",
    "12-art-of-delegation.jpg",
    "11-conflict-management.jpg",
    "10-stakeholder-management.jpg",
    "08-strategic-innovation-before-crisis.jpg",
    "07-charismatic-leadership.jpg",
    "03-adkar-change-management.jpg",
    "01-organization-repository.jpg",
    "06-leadership-legacy.jpg",
    "05-creativity-and-leadership.jpg",
    "04-healthcare-noncompliance-risks.jpg",
    "02-national-competencies.jpg",
  ],

  "digital-transformation": [
    "1798212442074-1779846631259.jpg",
    "1798270589390-63eda9fe-5da2-4c93-b9bd-610334416530.png",
    "1798096670014-e5024f7d-d72c-4caa-a76e-623ffc1f651e.jpg",
    "1797745247763-9e31670c-0665-440a-9d17-38f346748cc3.png",
    "1797745112598-4de42955-48a7-44fe-93ca-d1dec053f189.png",
    "1797745482716-361ff3fa-5c4c-4c24-9302-0782f5e39a3e.png",
    "1797931308957-9ad093e8-30fe-4340-b15a-f57e987f2996.png",
    "1797745406429-52e59e70-b589-43f8-b59b-d7017f9c23e3-1.png",
    "1797745328649-251ff3ba-4666-4026-8cf9-4d26a1940d74.png",
    "back-end.jpg",
    "front-end.jpg",
    "full-stack.png",
    "23-end-medical-ai-hallucinations.jpg",
    "22-ethics-vs-legality-data-security.jpg",
    "21-red-team-attack-simulation.jpg",
    "20-system-scalability.jpg",
    "19-dxa-systems-integration.jpg",
    "18-systems-integration.jpg",
    "17-when-prompt-engineering-wasnt-enough.jpg",
    "16-code-protected-logic-lost.jpg",
    "15-software-security-ai-models.jpg",
    "14-technical-debt.jpg",
    "13-disruptive-software-innovation.jpg",
    "12-building-web-experience.jpg",
    "11-healthcare-translator-gap.jpg",
    "10-reengineering-clinical-innovation.jpg",
    "09-customer-experience-digital-marketing.jpg",
    "08-digital-business-leadership.jpg",
    "07-digital-transformation-journey.jpg",
    "06-observation-shadowing-product.jpg",
    "05-agile-mvp.jpg",
    "04-white-hat-system-engineering.jpg",
    "03-programming-input-output.jpg",
    "02-ui-ux-fashion-makeup.jpg",
    "01-linkedin-vs-pdf-resume.jpg",
  ],

 ai: [
    "1797930000497-mai-abu-al-saud-simulation-shorter-intro.mp4",
    "14-strategic-plan-board.jpg",
    "advisory-consultancy.jpg",
    "1798210527647-1780107148160.jpg",
    "1798211742719-1779935104293.jpg",
    "1798117783587-1783691212624.jpg",
    "1797746207080-823422b3-caa4-4f1d-a088-5c78898e6e8d.png",
    "1798052875686-c21457d9-94c9-4cfd-9a8b-639434267100.png",
    "1797745590789-11e6834c-31ad-47c5-9b97-dde67adf78bc.png",
    "1797746254198-dddf1ecc-c743-4710-92c8-2f88af25e999.png",
    "1797746558965-fc858967-0e72-49e9-a70b-eb871f6105b0.png",
    "1797951208929-2f8368b2-40f0-4d8a-a41c-c1449e69917c.png",
    "1797934834114-f2542906-1f5b-4225-82fd-7b0f6bc41766.png",
    "1797930325187-846ecb98-c802-4d9f-ac1b-53690f382100.png",
    "1797921442842-4b84209f-7680-43e7-959e-8971608673aa.png",
    "1797914376165-cacb6213-f292-4417-bd76-4b64f685fe66.png",
  "ai-audit.jpg",
  "30-ai-medical-safety-governance-visual.jpg",
  "29-ai-medical-safety-governance.jpg",
  "26-ai-hallucination-control.jpg",
  "27-medical-ai-hallucination-control.jpg",
  "25-ai-medical-model-patient-safety.jpg",
  "24-ai-nuclear-medicine-imaging.jpg",
  "23-med-ai-clincal-ethics.jpg",
  "21-ai-responsible-healthcare.jpg",
  "22-ai-referal-engine.jpg",
  "17-swot-ai-clinical-simulation-cpip.jpg",
  "08-patient-ai-behaviour-cpip.jpg",
  "07-ai-governance-healthcare.jpg",
  "20-ai-persona-analysis.jpg",
  "18-ai-persona-analysis.jpg",
  "19-ai-era-keywords-vs-context (2).jpg",
  "16-clinical-ai-prompt-vs-chat.jpg",
  "15-root-cause-analysis-ai-systems.jpg",
  "14-bridging-healthcare-and-ai.jpg",
  "13-ai-workforce-empowerment.jpg",
  "12-governance-institutional-immunity.jpg",
  "11-executive-persona-analysis.jpg",
  "10-ats-filtering-vs-ai-analysis.jpg",
  "09-safe-ethical-healthcare-prompts.jpg",
  "06-ai-powered-talent-intelligence.jpg",
  "05-physicians-ai-assistance.jpg",
  "04-ai-epic-physician-centric-simulation.jpg",
  "03-ai-quality-risk-management.jpg",
  "02-ai-auditing.jpg",
  "01-ai-hiring-leadership-selection.jpg"
],

  epic: [
    "1798206529850-11-single-visit-vs-multi-visits.jpg",
    "1798205533317-1780922535526.jpg",
    "01-jhah-epic-nuclear-medicine-project.jpg",
    "10-accreditation-vs-ownership.jpg",
    "02-nuclear-medicine-patient-care.jpg",
    "03-nuclear-medicine-workflows.jpg",
    "11-single-visit-vs-multi-visits.jpg",
    "06-disruptive-technology-jhah.jpg",
    "05-ui-ux-user-centred-design.jpg",
    "04-scrum-vs-kanban.jpg",
    "09-mobile-epic-workflow.jpg",
    "07-nmis-integration-epic.jpg",
    "08-safety-box-digital-cabinet.jpg",
  ],

  "nuclear-medicine": [
    "1798283980727-772e4a22-33d7-4c06-ae36-119a5bda3a48.png",
    "1797745769356-43df2f91-f5aa-4180-9d3f-5f5e95890a4c.png",
    "1797745859576-516ecc9b-6867-40f3-b1fb-63960343315d.png",
    "1797745827540-96a3f78e-f5b5-479f-b035-a752de6e72fd.png",
    "1797745800242-50eca3fd-04e3-4573-a253-395db8753d1f.png",
    "1797745887934-570a0748-92d1-4d1f-a672-0eb05e5ced51.png",
    "1797966178022-ce17628f-fd53-4e6e-b47c-85c198755a5e.png",
    "1797963924775-8090f5c9-6d67-47c6-aef0-e364b9edd5f2.png",
    "01-people-process-business-environment.jpg",
    "nm-multidisplinities.png",
    "02-ai-nuclear-medicine-operations.jpg",
    "28-radiology-capital-asset-transfer.jpg",
    "27-verbal-vs-email-handover.jpg",
    "26-rapid-response-vs-code-blue.jpg",
    "25-datix-patient-safety.jpg",
    "24-nuclear-medicine-safety-coordinator.jpg",
    "23-it-radiation-safety.jpg",
    "22-timing-is-the-diagnosis.jpg",
    "21-innovation-dxa-reporting.jpg",
    "20-blockchain-nuclear-medicine.jpg",
    "19-image-data-analysis.jpg",
    "18-osteoporosis-detection-dxa.jpg",
    "17-dream-to-innovation.jpg",
    "16-dxa-reporting-transformation.jpg",
    "15-iot-radiology-nuclear-medicine.jpg",
    "14-transforming-e-cam-gamma-camera.jpg",
    "13-digital-cardiac-imaging.jpg",
    "12-pet-ct-vs-spect-ct.jpg",
    "11-gamma-camera-power-shutdown.jpg",
    "10-quality-excellence-nuclear-medicine.jpg",
    "09-half-lives-nuclear-medicine.jpg",
    "08-wbc-labelling-tc99m-hmpao.jpg",
    "07-radiopharmaceutical-localization.jpg",
    "06-nmis-information-systems.jpg",
    "05-nuclear-medicine-centrifuge.jpg",
    "03-nuclear-medicine-supply-chain.jpg",
  ],
};

const galleryLabels = {
  leadership: "Executive Leadership",
  "digital-transformation": "Digital Transformation and Software Engineering",
  ai: "AI and Governance",
  epic: "EPIC Systems",
  "nuclear-medicine": "Nuclear Medicine",
};

// ======================================================================
// 2. PUBLICATION GALLERY CREATION
// ======================================================================

document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  if (document.querySelector(".publication-library")) return;
  const folder = gallery.dataset.gallery;
  const files = publicationImages[folder] || [];
  const countLabel = document.querySelector(`[data-count-for="${folder}"]`);

  if (countLabel) {
    countLabel.textContent = `${files.length} Visuals`;
  }

  files.forEach((file, index) => {
    const imageFilePath = file.includes("/") ? file : `${folder}/${file}`;
    const imagePath = `./articles/${imageFilePath
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/")}`;
    const articleCard = document.createElement("button");
    const image = document.createElement("img");

    articleCard.type = "button";
    articleCard.className = "article-card";
    articleCard.setAttribute("aria-label", `Open ${galleryLabels[folder]} visual ${index + 1}`);

    image.src = imagePath;
    image.alt = `${galleryLabels[folder]} publication visual ${index + 1}`;
    image.loading = index < 2 ? "eager" : "lazy";
    image.decoding = "async";

    articleCard.appendChild(image);
    gallery.appendChild(articleCard);

    articleCard.addEventListener("click", () => {
      openLightbox(imagePath, image.alt);
    });
  });
});

// ======================================================================
// 3. IMAGE LIGHTBOX
// ======================================================================

const lightbox = document.getElementById("image-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(imagePath, imageAlt) {
  lightboxImage.src = imagePath;
  lightboxImage.alt = imageAlt;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightboxImage.src = "";
  document.body.style.overflow = "";
}

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox?.classList.contains("open")) {
    closeLightbox();
  }
});

// ======================================================================
// 4. FLOATING CATEGORY NAVIGATION
// ======================================================================

const floatingNav = document.getElementById("floating-category-nav");
const floatingNavToggle = floatingNav?.querySelector(".category-nav-toggle");
const floatingNavClose = floatingNav?.querySelector(".category-nav-close");
const floatingNavLinks = [...(floatingNav?.querySelectorAll('a[href^="#"]') || [])];

function setFloatingNav(open) {
  if (!floatingNav || !floatingNavToggle) return;
  floatingNav.classList.toggle("is-open", open);
  floatingNavToggle.setAttribute("aria-expanded", String(open));
}

floatingNavToggle?.addEventListener("click", () => {
  setFloatingNav(!floatingNav.classList.contains("is-open"));
});

floatingNavClose?.addEventListener("click", () => {
  setFloatingNav(false);
  floatingNavToggle?.focus();
});

floatingNavLinks.forEach((link) => {
  link.addEventListener("click", () => setFloatingNav(false));
});

document.addEventListener("click", (event) => {
  if (floatingNav?.classList.contains("is-open") && !floatingNav.contains(event.target)) {
    setFloatingNav(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && floatingNav?.classList.contains("is-open")) {
    setFloatingNav(false);
    floatingNavToggle?.focus();
  }
});

const observedSections = floatingNavLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (observedSections.length) {
  const updateActiveSection = () => {
    const marker = window.innerHeight * 0.38;
    let current = observedSections[0];

    observedSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });

    floatingNavLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  updateActiveSection();
  window.addEventListener("scroll", updateActiveSection, { passive: true });
}
