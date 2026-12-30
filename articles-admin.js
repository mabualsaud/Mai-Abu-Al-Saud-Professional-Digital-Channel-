// ======================================================================
// ARTICLES ADMIN MODE | GITHUB PAGES
// Open articles.html?admin=1. Nothing is shown to regular visitors.
// ======================================================================

(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("admin") !== "1") return;
  if (!window.location.pathname.startsWith("/Mai-Abu-Al-Saud-Professional-Digital-Channel-/")) return;

  // Publish exclusively to the independent publications website.
  const repositories = [
    { owner: "mabualsaud", name: "Mai-Abu-Al-Saud-Professional-Digital-Channel-", scriptPath: "articles.js" },
  ];

  const allowedAdmin = "mabualsaud";
  const tokenStorageKey = "articles-github-token";
  const apiRoot = "https://api.github.com";
  const galleryKeys = {
    leadership: "leadership",
    "digital-transformation": '"digital-transformation"',
    ai: "ai",
    epic: "epic",
    "nuclear-medicine": '"nuclear-medicine"',
  };
  const excludedPublicationImages = new Set([
    "articles/leadership/09-prayer-for-noble-character.jpg",
    "articles/nuclear-medicine/04-radiopharmaceutical-quality-control.jpg",
    "articles/ai/28-clinical-reasoning-vs-medical-llm.jpg",
    "articles/leadership/1797746028966-81446d2f-f947-478d-96e3-70222b1a2a10.png",
  ]);
  const epicPriority = [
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
  ];
  const nuclearMedicinePriority = [
    "01-people-process-business-environment.jpg",
    "nm-multidisplinities.png",
    "02-ai-nuclear-medicine-operations.jpg",
  ];

  let token = sessionStorage.getItem(tokenStorageKey) || "";
  const defaultBranches = new Map();

  const panel = document.createElement("section");
  panel.className = "articles-admin-panel";
  panel.setAttribute("aria-labelledby", "articles-admin-title");
  panel.innerHTML = `
    <h2 id="articles-admin-title">إدارة المقالات والمحتوى</h2>
    <p>أدخلي رمز GitHub الخاص بك. سيبقى الرمز في هذه الجلسة فقط ولن يظهر لزوار الموقع.</p>
    <div class="admin-login-row">
      <input class="admin-token-input" type="password" autocomplete="off"
        placeholder="GitHub fine-grained token" aria-label="GitHub access token">
      <button class="admin-login-button" type="button">دخول الإدارة</button>
    </div>
    <button class="admin-login-button admin-library-button" type="button" hidden>تهيئة أقسام المقالات</button>
    <button class="admin-login-button admin-write-button" type="button" hidden>Write an Article</button>
    <button class="admin-login-button admin-drafts-button" type="button" hidden>المسودات</button>
    <button class="admin-login-button admin-author-button" type="button" hidden>تحديث بيانات المؤلف للمقالات السابقة</button>
    <button class="admin-login-button admin-shorten-button" type="button" hidden>اختصار روابط المقالات السابقة</button>
    <button class="admin-login-button admin-logout-button" type="button" hidden>تسجيل الخروج</button>
    <div class="admin-status" role="status" aria-live="polite"></div>
  `;

  const firstCategory = document.querySelector(".category-section");
  const staticGallery = document.querySelector(".cards[data-publication-gallery]");
  const panelAnchor = firstCategory || staticGallery;
  if (panelAnchor) panelAnchor.parentNode.insertBefore(panel, panelAnchor);
  else (document.querySelector("main") || document.body).prepend(panel);
  if (document.querySelector(".publication-library")) {
    document.querySelectorAll(".category-section,.floating-category-nav,.gallery-heading,.channel-hero").forEach((element) => { element.style.display = "none"; });
  }
  if (staticGallery) {
    const adminStyle = document.createElement("style");
    adminStyle.textContent = `.articles-admin-panel{margin:24px 0;padding:20px;border:1px solid #334155;border-radius:16px;background:#0b1528;color:#fff;direction:rtl}.articles-admin-panel h2{margin:0 0 10px;font-size:22px}.articles-admin-panel p{color:#cbd5e1;margin:0 0 14px}.admin-login-row{display:flex;gap:8px;flex-wrap:wrap}.admin-token-input{flex:1;min-width:160px;padding:12px;border:1px solid #475569;border-radius:8px;background:#111f34;color:#fff;font:inherit;direction:ltr}.admin-login-button,.category-upload-button{padding:10px 15px;border:1px solid #38bdf8;border-radius:10px;background:#12334b;color:#e0f2fe;font:inherit;font-weight:700;cursor:pointer;margin:4px}.admin-login-button[hidden],.admin-login-row[hidden]{display:none!important}.admin-login-button:disabled,.category-upload-button:disabled{opacity:.6;cursor:wait}.admin-status{margin-top:10px;color:#7dd3fc}.admin-status.is-error{color:#fca5a5}.card .article-edit-button{align-self:stretch;margin:10px 12px 14px}.category-admin-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}`;
    document.head.appendChild(adminStyle);
  }

  const tokenInput = panel.querySelector(".admin-token-input");
  const loginButton = panel.querySelector(".admin-login-button");
  const libraryButton = panel.querySelector(".admin-library-button");
  const recoveryButton = document.createElement("button");
  recoveryButton.type = "button";
  recoveryButton.className = "admin-login-button";
  recoveryButton.textContent = "معاينة واستعادة بطاقات المقالات";
  recoveryButton.hidden = true;
  libraryButton.after(recoveryButton);
  const writeButton = panel.querySelector(".admin-write-button");
  const draftsButton = panel.querySelector(".admin-drafts-button");
  const authorButton = panel.querySelector(".admin-author-button");
  const shortenButton = panel.querySelector(".admin-shorten-button");
  const logoutButton = panel.querySelector(".admin-logout-button");
  logoutButton.addEventListener("click", () => { sessionStorage.removeItem(tokenStorageKey); window.location.reload(); });
  const status = panel.querySelector(".admin-status");
  tokenInput.value = token;

  const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };

  const githubRequest = async (path, options = {}) => {
    const response = await fetch(`${apiRoot}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      let detail = "";
      try {
        const error = await response.json();
        detail = error.message ? `: ${error.message}` : "";
      } catch (_) {
        detail = "";
      }
      throw new Error(`GitHub request failed (${response.status})${detail}`);
    }

    return response.status === 204 ? null : response.json();
  };

  const bytesToBase64 = (bytes) => {
    let binary = "";
    const chunkSize = 0x8000;
    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
    }
    return btoa(binary);
  };

  const textToBase64 = (value) => bytesToBase64(new TextEncoder().encode(value));

  const base64ToText = (value) => {
    const binary = atob(value.replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  };

  const safeFilename = (name) => {
    const dot = name.lastIndexOf(".");
    const extension = dot >= 0 ? name.slice(dot).toLowerCase() : ".jpg";
    const basename = (dot >= 0 ? name.slice(0, dot) : name)
      .normalize("NFKD")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "article";
    return `${Date.now()}-${basename}${extension}`;
  };

  const addImageToGalleryScript = (source, folder, filename) => {
    const key = galleryKeys[folder];
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const arrayStart = new RegExp(`(^\\s*${escapedKey}\\s*:\\s*\\[\\s*\\r?\\n)`, "m");
    const match = source.match(arrayStart);

    if (!match) throw new Error("لم أتمكن من العثور على القسم داخل articles.js");

    const newline = source.includes("\r\n") ? "\r\n" : "\n";
    const entry = `    "${filename.replace(/"/g, "")}",${newline}`;
    return source.replace(arrayStart, `${match[1]}${entry}`);
  };

  const galleryEntries = (source, folder) => {
    const key = galleryKeys[folder];
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = source.match(new RegExp(`^\\s*${escapedKey}\\s*:\\s*\\[([\\s\\S]*?)\\]`, "m"));
    if (!match) throw new Error(`Missing gallery: ${folder}`);
    return new Set([...match[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((entry) => JSON.parse(entry[0])));
  };
  const prioritizeGallery = (source, folder) => {
    const priority = folder === "epic" ? epicPriority : folder === "nuclear-medicine" ? nuclearMedicinePriority : null;
    if (!priority) return source;
    const entries = [...galleryEntries(source, folder)];
    const ordered = [...priority.filter((file) => entries.includes(file)), ...entries.filter((file) => !priority.includes(file))];
    if (entries.every((file, index) => file === ordered[index])) return source;
    const newline = source.includes("\r\n") ? "\r\n" : "\n";
    const key = galleryKeys[folder].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(^[ \\t]*${key}\\s*:\\s*\\[)[\\s\\S]*?(\\])(?=\\s*,?\\s*$)`, "m");
    return source.replace(pattern, (_, start, end) => `${start}${newline}${ordered.map((file) => `    ${JSON.stringify(file)},`).join(newline)}${newline}  ${end}`);
  };

  const categoryNames = {
    leadership: "Executive Leadership",
    "digital-transformation": "Digital Transformation & Software Engineering",
    ai: "AI & Governance",
    epic: "EPIC Systems",
    "nuclear-medicine": "Nuclear Medicine",
  };
  const categoryDescriptions = {
    leadership: {
      ar: "مقالات فكرية ومهنية واستشارية في مجالات الإدارة التنفيذية والقيادة والحوكمة المؤسسية، ورؤى استراتيجية في تطوير المؤسسات والارتقاء بالأداء المؤسسي والتميز الإداري والقيادي.",
      en: "Professional, advisory, and thought leadership articles on executive management, leadership, and corporate governance, alongside strategic insights into organizational development, institutional performance, and management and leadership excellence.",
    },
    "digital-transformation": {
      ar: "يمثل هذا القسم مجموعة مقالاتي في التحول الرقمي وهندسة البرمجيات، استنادًا إلى خبرتي المهنية ودراستي الأكاديمية في مرحلة الماجستير، مع التركيز على التكامل بين الطب والهندسة، وبناء جسور معرفية وتقنية تسهم في تطوير كلا المجالين وتعزيز الابتكار فيهما.",
      en: "This section features a collection of my articles on digital transformation and software engineering, drawing on my professional experience and postgraduate studies at the master's level, with a focus on integrating medicine and engineering and building knowledge and technological bridges that advance both disciplines and foster innovation.",
    },
    ai: {
      ar: "مجموعة مقالاتي العلمية والبحثية والهندسية والاستشارية في الذكاء الاصطناعي والحوكمة، استنادًا إلى دراستي الأكاديمية وأبحاثي وابتكاراتي، ورؤيتي المستقبلية في تطوير تقنيات الذكاء الاصطناعي وتوظيفها بمسؤولية وأمان، بما يحقق التكامل بين الابتكار التقني والحوكمة والأخلاقيات.",
      en: "A collection of my scientific, research, engineering, and advisory articles on artificial intelligence and governance, drawing on my academic studies, research, innovations, and forward-looking vision for the development and responsible deployment of AI technologies, integrating technological innovation, governance, safety, and ethics.",
    },
    epic: {
      ar: "مجموعة مقالاتي المهنية والهندسية في تصميم نظام Epic للطب النووي في مركز جونز هوبكنز أرامكو الطبي (JHAH)، والانتقال إلى نظام متعدد الزيارات يعكس سير العمل الحقيقي لقسم الطب النووي، ويرفع كفاءة التشغيل بما يحقق أعلى معايير الجودة وسلامة المرضى.",
      en: "A collection of my professional and engineering articles on the design of the Epic Nuclear Medicine system at Johns Hopkins Aramco Healthcare (JHAH), and the transition to a multi-visit system that reflects the actual workflow of the Nuclear Medicine Department, enhances operational efficiency, and achieves the highest standards of quality and patient safety.",
    },
    "nuclear-medicine": {
      ar: "مجموعة مقالاتي العلمية والتخصصية والمهنية في الطب النووي، استنادًا إلى خبرة مهنية امتدت لأربعة عشر عامًا في قيادة وتطوير أحد أكثر التخصصات حساسية وخطورة في مجال العلوم الإشعاعية، ومشاركة المعرفة والخبرات العلمية والسريرية، ودعم التعليم والتطوير المهني والارتقاء بمعايير الممارسة الطبية والجودة والسلامة.",
      en: "A collection of my scientific, specialized, and professional articles on nuclear medicine, drawing on 14 years of professional experience in leading and advancing one of the most sensitive and high-risk specialties in radiological sciences, sharing scientific and clinical expertise, supporting education and professional development, and advancing standards of clinical practice, quality, and safety.",
    },
  };
  const officialBase = "https://mabualsaud.github.io/my-official-website/";
  const articleAuthor = {
    "@type": "Person",
    "@id": `${officialBase}#mai-abu-al-saud`,
    name: "Mai Abdullah Hassan Abu Al Saud",
    alternateName: ["مي عبدالله حسن أبو السعود", "Mai Abu Al Saud", "Mey Abu Al Saud"],
    url: `${officialBase}index.html`,
    sameAs: ["https://www.linkedin.com/in/mai-abu-al-saud/", "https://github.com/mabualsaud"],
  };
  const digitalChannelBase = "https://mabualsaud.github.io/Mai-Abu-Al-Saud-Professional-Digital-Channel-/";
  const digitalChannelTitle = "Eng. Mai Abu Al Saud | Publication Articles";
  const digitalChannelDescription = "Mai Abu Al Saud's knowledge platform archives scientific, engineering, research and advisory articles on medicine, AI, digital transformation and leadership.";
  const digitalChannelIntro = {
    ar: "مرحبًا بكم في منصتي المعرفية الشخصية، التي أوثّق من خلالها أعمالي وخبراتي وإنجازاتي في المجالين الطبي والهندسي، لتكون بوابة معرفية تربط بين هذين العالمين وتفتح آفاقًا للتكامل والابتكار بينهما.",
    en: "Welcome to my personal knowledge platform, where I document my work, experience, and achievements in medicine and engineering. It serves as a knowledge gateway connecting these two worlds and opening new opportunities for integration and innovation.",
    archiveAr: "وتضم هذه المنصة أرشيفًا لمقالاتي العلمية والهندسية والمهنية والبحثية والاستشارية المنشورة على صفحتي المهنية في LinkedIn، والتي تمثل امتدادًا لمسيرتي العلمية والأكاديمية والمهنية في المجالات الطبية والهندسية والقيادية.",
    archiveEn: "This platform brings together an archive of my scientific, engineering, professional, research, and advisory articles published on my professional LinkedIn profile, representing an extension of my scientific, academic, and professional journey across medicine, engineering, and leadership.",
  };
  const digitalChannelLegacy = {
    ar: ["وليكن هذا إرثًا أتركه بعد رحيلي عن هذا العالم، وعلمًا يُنتفع به.", "«فإذا أردت أن تُذكر بعد الموت، فاكتب ما يستحق القراءة، أو افعل ما يستحق الكتابة.»"],
    en: ["May this be the legacy I leave behind after my departure from this world, and a source of knowledge that continues to benefit others.", "“For if you wish to be remembered after death, write what is worth reading, or do what is worth writing.”"],
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
  const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");
  const isLinkedInUrl = (value) => typeof value === "string" && /^https:\/\/(?:(?:[a-z0-9-]+\.)*linkedin\.com|lnkd\.in)\/[^\s?#/][^\s]*$/i.test(value);
  const articleFilename = (filename) => `${filename}.html`;
  const articlePageName = (filename, metadata = {}) => metadata.page || articleFilename(filename);
  const isVideoFilename = (filename) => typeof filename === "string" && /\.(?:mp4|webm)$/i.test(filename);
  const hasArticleCover = (source, filename) => source.includes(`<${isVideoFilename(filename) ? "video" : "img"} class="cover" src="${escapeHtml(encodePath(filename))}"`);
  const createArticlePageName = (title, filename) => {
    const arabicLetters = { "ا": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y", "ى": "a", "ة": "h", "ء": "" };
    const readable = [...title.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")].map((letter) => arabicLetters[letter] ?? letter).join("");
    const slug = readable.replace(/[^a-z0-9]+/g, "-").split("-").filter(Boolean).slice(0, 4).join("-").slice(0, 32).replace(/-+$/, "") || "article";
    let hash = 0;
    for (const character of filename) hash = (Math.imul(hash, 31) + character.codePointAt(0)) >>> 0;
    return `${slug}-${hash.toString(36)}.html`;
  };
  const isArticleMediaPath = (path) => typeof path === "string" && /^media\/[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp|gif|avif)$/i.test(path);
  const sanitizeArticleHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const allowed = new Set(["P", "DIV", "BR", "H2", "H3", "H4", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "BLOCKQUOTE", "PRE", "CODE", "A", "HR", "IMG"]);
    for (const element of [...doc.body.querySelectorAll("*")]) {
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH", "FORM", "TEMPLATE"].includes(element.tagName)) { element.remove(); continue; }
      if (!allowed.has(element.tagName)) { element.replaceWith(...element.childNodes); continue; }
      if (element.tagName === "IMG") {
        const reference = element.getAttribute("data-article-image") || element.getAttribute("src");
        const alt = element.getAttribute("alt") || "";
        if (!isArticleMediaPath(reference)) { element.remove(); continue; }
        for (const attribute of [...element.attributes]) element.removeAttribute(attribute.name);
        element.setAttribute("src", reference);
        element.setAttribute("alt", alt);
        element.setAttribute("loading", "lazy");
        continue;
      }
      const href = element.tagName === "A" ? element.getAttribute("href") : null;
      for (const attribute of [...element.attributes]) element.removeAttribute(attribute.name);
      if (href && /^https?:\/\//i.test(href)) { element.setAttribute("href", href); element.setAttribute("rel", "noopener noreferrer"); }
    }
    return doc.body.innerHTML.trim();
  };
  const plainArticleText = (html) => new DOMParser().parseFromString(html.replace(/<\/(?:p|div|h[2-4]|li|blockquote|pre)>|<br\s*\/?\s*>/gi, "$& "), "text/html").body.textContent.trim().replace(/\s+/g, " ");
  const repositoryRoot = (repository) => `/repos/${repository.owner}/${repository.name}`;
  const pagePath = (repository) => repository.scriptPath.startsWith("js/") ? "html/articles.html" : "index.html";
  const categoryPagePath = (folder) => `html/${folder.replace(/-/g, "_")}_articles.html`;
  const categoryName = (folder, isDigitalChannel = false) => {
    if (isDigitalChannel && folder === "nuclear-medicine") return "Healthcare & Nuclear Medicine";
    if (isDigitalChannel && folder === "epic") return "Epic System at JHAH";
    return categoryNames[folder];
  };
  const isChannelRepository = (repository) => repository.name === "Mai-Abu-Al-Saud-Professional-Digital-Channel-";
  const categoryNavigation = (repository, folder, articlePage = false) => {
    const links = Object.keys(categoryNames).map((key) => `<a href="${articlePage ? `../../${categoryPagePath(key)}` : categoryPagePath(key).split("/").pop()}"${key === folder ? ` class="is-current" aria-current="${articlePage ? "location" : "page"}"` : ""}>${escapeHtml(categoryName(key, isChannelRepository(repository)))}</a>`).join("");
    const indexLink = articlePage ? `../../${pagePath(repository)}` : pagePath(repository).startsWith("html/") ? "articles.html" : "../index.html";
    return `<nav class="article-section-navigation" aria-label="Publication categories"><a class="article-index-link" href="${indexLink}">← All Publications</a><div class="article-section-links">${links}</div></nav>`;
  };
  const readFile = async (repository, path) => {
    try {
      return await githubRequest(`${repositoryRoot(repository)}/contents/${encodePath(path)}?ref=${encodeURIComponent(defaultBranches.get(repository.name))}`);
    } catch (error) {
      if (error.message.includes("(404)")) return null;
      throw error;
    }
  };
  const writeFile = async (repository, path, content, message, existing) => {
    const current = existing === undefined ? await readFile(repository, path) : existing;
    if (current && base64ToText(current.content) === content) return;
    await githubRequest(`${repositoryRoot(repository)}/contents/${encodePath(path)}`, {
      method: "PUT",
      body: JSON.stringify({ message, content: textToBase64(content), branch: defaultBranches.get(repository.name), ...(current ? { sha: current.sha } : {}) }),
    });
  };
  const galleryExclusionsPath = "articles/excluded-images.json";
  const loadGalleryExclusions = async () => {
    const files = await Promise.all(repositories.map((repository) => readFile(repository, galleryExclusionsPath)));
    for (const file of files) {
      if (!file) continue;
      const entries = JSON.parse(base64ToText(file.content));
      if (!Array.isArray(entries)) throw new Error("Invalid gallery exclusions file");
      for (const path of entries) {
        if (typeof path === "string" && /^articles\/[^/]+\/[^/]+$/.test(path) && galleryKeys[path.split("/")[1]]) excludedPublicationImages.add(path);
      }
    }
  };
  const persistGalleryExclusions = async () => {
    const content = JSON.stringify([...excludedPublicationImages].sort(), null, 2) + "\n";
    for (const repository of repositories) await writeFile(repository, galleryExclusionsPath, content, "Update excluded publication images");
  };
  const removeImageFromCategory = (source, folder, filename) => {
    const key = galleryKeys[folder].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escaped = filename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const array = new RegExp(`(^[ \\t]*${key}\\s*:\\s*\\[)([\\s\\S]*?)(\\])(?=\\s*,?\\s*$)`, "m");
    const entry = new RegExp(`^[ \\t]*"${escaped}",?[ \\t]*\\r?\\n`, "gm");
    return source.replace(array, (_, start, body, end) => start + body.replace(entry, "") + end);
  };
  const removeExcludedReferences = (source) => {
    for (const path of excludedPublicationImages) {
      const [, folder, filename] = path.split("/");
      source = removeImageFromCategory(source, folder, filename);
    }
    return source;
  };
  const deletePublishedFile = async (repository, path) => {
    const file = await readFile(repository, path);
    if (!file) return;
    await githubRequest(`${repositoryRoot(repository)}/contents/${encodePath(path)}`, {
      method: "DELETE",
      body: JSON.stringify({ message: `Remove published article ${path.split("/").pop()}`, sha: file.sha, branch: defaultBranches.get(repository.name) }),
    });
  };
  const removeFromMasterSitemap = async (repository, url) => {
    if (repository !== repositories[0]) return;
    const path = "sitemap.xml";
    const file = await readFile(repository, path);
    if (!file) return;
    const source = base64ToText(file.content).replace(/<url\b[^>]*>[\s\S]*?<\/url>/g, (entry) => entry.includes(`<loc>${escapeHtml(url)}</loc>`) ? "" : entry);
    await writeFile(repository, path, source, "Remove unpublished article from sitemap", file);
  };
  const libraryStyle = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#020617;color:#e8eef9;font:17px/1.75 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:32px 22px 64px}a{color:#7dd3fc}h1,h2{line-height:1.25}h1{font-size:clamp(2rem,5vw,3.2rem)}.byline{color:#a8b8d0}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:20px;list-style:none;padding:0}.card{background:#0b1528;border:1px solid #25334b;border-radius:16px;overflow:hidden}.card img{display:block;width:100%;height:210px;object-fit:contain;background:#050b18}.card div{padding:16px}.card a{font-weight:700}.article-body{max-width:78ch;margin:28px auto}.article-body p{white-space:pre-wrap;overflow-wrap:anywhere}.cover{display:block;width:min(100%,850px);max-height:650px;object-fit:contain;margin:24px auto;border-radius:12px}footer{margin-top:48px;border-top:1px solid #25334b;padding-top:18px;color:#a8b8d0}`;
  const articleLinkStyle = `.card{display:flex;flex-direction:column}.card div{display:flex;flex-direction:column;flex:1;gap:14px}.card .article-title{font-weight:700;line-height:1.4}.card .read-full-article{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:auto;padding:11px 15px;border:1px solid #38bdf8;border-radius:10px;color:#e0f2fe;background:#10283d;text-decoration:none;line-height:1.35;transition:background .2s,color .2s}.card .read-full-article:hover,.card .read-full-article:focus-visible{color:#020617;background:#7dd3fc;outline:2px solid #7dd3fc;outline-offset:3px}.category-description{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin:24px 0 32px;padding:22px 24px;border:1px solid #334155;border-radius:16px;background:linear-gradient(145deg,#111d2d,#090f19);color:#d8e2f1;direction:rtl}.category-description p{margin:0;font-size:clamp(16px,1.6vw,18px);line-height:1.8;text-align:start}.category-description p[lang=en]{border-inline-end:1px solid #334155;padding-inline-end:20px}@media(max-width:740px){.category-description{grid-template-columns:1fr;gap:16px;padding:18px}.category-description p[lang=en]{border-inline-end:0;padding-inline-end:0;border-top:1px solid #334155;padding-top:16px}}`;
  const categoryNavigationStyle = `.article-section-navigation{display:flex;flex-direction:column;gap:15px;margin:0 0 34px;padding:16px 0 20px;border-bottom:1px solid #334155}.article-index-link{align-self:flex-start;color:#7dd3fc;font-size:15px;font-weight:750;text-decoration:none}.article-section-links{display:flex;flex-wrap:wrap;gap:9px}.article-section-links a{padding:9px 13px;border:1px solid #34465c;border-radius:10px;color:#d8e2f1;background:#0b1528;text-decoration:none;font-size:14px;font-weight:650;line-height:1.4;transition:background .2s,color .2s,border-color .2s}.article-section-links a.is-current{color:#fff;background:#12334b;border-color:#38bdf8;box-shadow:0 0 0 1px #38bdf833}.article-section-links a:hover,.article-section-links a:focus-visible,.article-index-link:hover,.article-index-link:focus-visible{color:#7dd3fc;border-color:#7dd3fc;outline:2px solid #7dd3fc;outline-offset:2px}@media(max-width:600px){.article-section-navigation{margin-bottom:24px}.article-section-links{gap:7px}.article-section-links a{font-size:13px;padding:8px 10px}}@media(prefers-reduced-motion:reduce){.article-section-links a{transition:none}}`;
  const epicProjectLinkStyle = `.category-project-link{margin:20px 0 26px}.epic-project-button{display:flex;align-items:center;justify-content:space-between;gap:22px;width:min(100%,600px);min-height:82px;padding:18px 24px;border:1px solid transparent;border-radius:18px;background:linear-gradient(120deg,#1b1424,#101f3a 64%,#102b42) padding-box,linear-gradient(110deg,#ed5252,#d4af37 48%,#38bdf8) border-box;box-shadow:0 16px 34px #0005,0 0 28px #38bdf81a;color:#f8fafc;text-decoration:none;transition:transform .25s,box-shadow .25s}.epic-project-button:hover,.epic-project-button:focus-visible{transform:translateY(-3px);box-shadow:0 18px 40px #0008,0 0 30px #38bdf838;outline:2px solid #7dd3fc;outline-offset:3px}.epic-project-button strong{display:block;font-size:clamp(17px,2.2vw,22px);line-height:1.35;color:#fff}.epic-project-button small{display:block;margin-top:5px;color:#d7c998;font-size:14px;line-height:1.4}.epic-project-arrow{display:grid;place-items:center;flex:0 0 42px;height:42px;border:1px solid #74d4fd;border-radius:50%;color:#7dd3fc;background:#0b1528;font-size:24px;transition:transform .25s}.epic-project-button:hover .epic-project-arrow{transform:translateX(3px)}@media(max-width:600px){.epic-project-button{padding:15px 16px;gap:12px;min-height:76px}.epic-project-arrow{flex-basis:35px;height:35px;font-size:20px}}@media(prefers-reduced-motion:reduce){.epic-project-button,.epic-project-arrow{transition:none}}`;
  const articleAuthorStyle = `.article-author-byline{margin:18px 0 24px;padding:16px 0;border-bottom:1px solid #334155;line-height:1.6}.article-author-byline a{display:inline-grid;gap:3px;color:#e2c66c;font-weight:750;text-decoration:none}.article-author-byline a:hover,.article-author-byline a:focus-visible{text-decoration:underline}.article-author-byline .author-name{display:block;font-size:clamp(16px,2vw,21px)}.article-author-byline .article-publication-date{display:block;margin-top:10px;color:#a8b8d0;font-size:15px}`;
  const articleMediaStyle = `.article-body img{display:block;max-width:100%;width:auto;height:auto;max-height:800px;object-fit:contain;margin:25px auto;border-radius:12px;background:#0b1528;box-shadow:0 10px 24px #0003}.card video{display:block;width:100%;height:210px;object-fit:contain;background:#050b18}video.cover{width:min(100%,850px);max-height:650px;background:#050b18}`;
  const articleAuthorByline = (article) => `<p class="byline article-author-byline"><a href="${articleAuthor.url}" rel="author"><span class="author-name" lang="ar" dir="rtl">م. مي عبدالله حسن أبو السعود</span><span class="author-name" lang="en" dir="ltr">Eng. ${escapeHtml(articleAuthor.name)}</span></a><span class="article-publication-date"><time datetime="${escapeHtml(article.datePublished)}">${escapeHtml(article.datePublished.slice(0, 10))}</time>${article.specialty ? ` · ${escapeHtml(article.specialty)}` : ""}</span></p>`;
  const htmlDocument = ({ title, description, canonical, language = "en", keywords = [], structuredData, body }) => `<!doctype html>
<html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">${keywords.length ? `<meta name="keywords" content="${escapeHtml(keywords.join(", "))}">` : ""}<link rel="canonical" href="${escapeHtml(canonical)}"><style>${libraryStyle}${articleLinkStyle}${categoryNavigationStyle}${epicProjectLinkStyle}${articleAuthorStyle}${articleMediaStyle}</style>${structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>` : ""}</head><body><main>${body}<footer>© Mai Abu Al Saud · <a href="${officialBase}">Professional Portfolio</a></footer></main></body></html>`;
  const loadCatalog = async (repository, folder) => {
    const path = `articles/${folder}/catalog.json`;
    const file = await readFile(repository, path);
    return { path, file, entries: file ? JSON.parse(base64ToText(file.content)) : {} };
  };
  const renderCategory = (repository, folder, files, catalog, previews = new Map()) => {
    const galleryFiles = [...files].filter((filename) => !excludedPublicationImages.has(`articles/${folder}/${filename}`));
    // Published articles no longer inherit their position from articles.js.
    // They are newest-first unless the admin has saved a manual order.
    const publishedFiles = galleryFiles.filter((filename) => catalog[filename]);
    const visualFiles = galleryFiles.filter((filename) => !catalog[filename]);
    publishedFiles.sort((left, right) => {
      const leftArticle = catalog[left] || {};
      const rightArticle = catalog[right] || {};
      const leftOrder = Number.isFinite(leftArticle.displayOrder) ? leftArticle.displayOrder : Number.POSITIVE_INFINITY;
      const rightOrder = Number.isFinite(rightArticle.displayOrder) ? rightArticle.displayOrder : Number.POSITIVE_INFINITY;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;
      const dateDifference = Date.parse(rightArticle.datePublished || 0) - Date.parse(leftArticle.datePublished || 0);
      return dateDifference || left.localeCompare(right);
    });
    files = [...publishedFiles, ...visualFiles];
    const category = categoryName(folder, isChannelRepository(repository));
    const description = categoryDescriptions[folder];
    const introduction = description ? `<section class="category-description" aria-label="About this category"><p lang="ar" dir="rtl">${escapeHtml(description.ar)}</p><p lang="en" dir="ltr">${escapeHtml(description.en)}</p></section>` : "";
    const projectPages = {
      epic: { path: "epic.html", title: "View the EPIC Project at JHAH", description: "Workflow Architecture Design" },
      ai: { path: "artificial-intelligence-projects.html", title: "Explore Artificial Intelligence Projects", description: "AI Research, Development & Innovation" },
    };
    const project = projectPages[folder];
    const projectLink = project ? `<div class="category-project-link"><a class="epic-project-button" href="${isChannelRepository(repository) ? `${officialBase}html/${project.path}` : project.path}"><span><strong>${escapeHtml(project.title)}</strong><small>${escapeHtml(project.description)}</small></span><span class="epic-project-arrow" aria-hidden="true">→</span></a></div>` : "";
    const cards = files.map((filename, index) => {
      const imagePath = `../articles/${encodePath(filename.includes("/") ? filename : `${folder}/${filename}`)}`;
      const article = catalog[filename];
      const title = article?.title || `${category} visual ${index + 1}`;
      const articleUrl = article ? `../articles/${folder}/${escapeHtml(encodePath(articlePageName(filename, article)))}` : "";
      const readLabel = article?.language === "ar" ? "اقرأ المقال كاملًا" : "Read Full Article";
      const readLink = article ? `<a class="read-full-article" href="${articleUrl}" aria-label="${escapeHtml(`${readLabel}: ${title}`)}"><span>${readLabel}</span><span aria-hidden="true">→</span></a>` : "";
      const cover = isVideoFilename(filename) ? `<video src="${escapeHtml(imagePath)}" aria-label="${escapeHtml(title)}" controls playsinline preload="metadata"></video>` : `<a href="${articleUrl || escapeHtml(imagePath)}"><img src="${escapeHtml(imagePath)}"${previews.has(imagePath) ? ` srcset="${previews.get(imagePath)}"` : ""} alt="${escapeHtml(title)}" decoding="async" loading="${index < 2 ? "eager" : "lazy"}"></a>`;
      const articleAttributes = article ? ` data-article-filename="${escapeHtml(filename)}" data-published="${escapeHtml(article.datePublished || "")}"` : "";
      const publicationDate = article?.datePublished ? `<time class="article-card-date" datetime="${escapeHtml(article.datePublished)}">${escapeHtml(article.datePublished.slice(0, 10))}</time>` : "";
      return `<li class="card"${articleAttributes}>${cover}${article ? `<div><span class="article-title" dir="auto">${escapeHtml(title)}</span>${publicationDate}${readLink}</div>` : ""}</li>`;
    }).join("\n");
    const adminScript = isChannelRepository(repository) ? "../articles-admin.js" : "../js/articles-admin.js";
    // `files` is an ordered array at this point (published articles, then loose visuals).
    files.size = files.length;
    return htmlDocument({ title: `${category} | Mai Abu Al Saud`, description: description?.en || `Professional articles and visual insights on ${category} by Mai Abu Al Saud.`, canonical: `${digitalChannelBase}${categoryPagePath(folder)}`, body: `${categoryNavigation(repository, folder)}<h1>${escapeHtml(category)}</h1>${projectLink}<p class="byline">Mai Abu Al Saud · ${files.size} publications and visuals</p>${introduction}<ul class="cards" data-publication-gallery="${folder}">${cards}</ul><script src="${adminScript}?v=thumbs1"></script>` });
  };
  const renderArticle = (repository, folder, filename, article) => {
    const path = `articles/${folder}/${encodePath(articlePageName(filename, article))}`;
    const canonical = `${digitalChannelBase}${path}`;
    const image = `${digitalChannelBase}articles/${folder}/${encodePath(filename)}`;
    const bodyHtml = article.bodyHtml !== undefined ? sanitizeArticleHtml(article.bodyHtml) : (article.body || "").split(/\n\s*\n/).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n");
    const description = article.description || plainArticleText(bodyHtml).slice(0, 155);
    const keywords = article.keywords || [];
    const attachments = (article.attachments || []).map((file) => `<li><a href="attachments/${escapeHtml(encodePath(file.filename))}" download>${escapeHtml(file.label)}</a></li>`).join("");
    const original = isLinkedInUrl(article.linkedinUrl) ? `<p><a href="${escapeHtml(article.linkedinUrl)}" rel="noopener noreferrer" target="_blank">${article.language === "ar" ? "المقال الأصلي على LinkedIn" : "Original article on LinkedIn"}</a></p>` : "";
    const video = isVideoFilename(filename);
    const cover = video ? `<video class="cover" src="${escapeHtml(encodePath(filename))}" aria-label="${escapeHtml(article.title)}" controls playsinline preload="metadata"></video>` : `<img class="cover" src="${escapeHtml(encodePath(filename))}" alt="${escapeHtml(article.title)}">`;
    const metadata = { "@context": "https://schema.org", "@type": "Article", headline: article.title, description, ...(video ? { video: { "@type": "VideoObject", name: article.title, description, contentUrl: image, uploadDate: article.datePublished } } : { image: [image] }), datePublished: article.datePublished, dateModified: article.dateModified, author: articleAuthor, articleSection: categoryNames[folder], mainEntityOfPage: canonical, inLanguage: article.language, ...(keywords.length ? { keywords } : {}), ...(article.specialty ? { about: { "@type": "Thing", name: article.specialty } } : {}), ...(original ? { isBasedOn: article.linkedinUrl } : {}) };
    return htmlDocument({ title: `${article.title} | ${articleAuthor.name}`, description, canonical, language: article.language, keywords, structuredData: metadata, body: `${categoryNavigation(repository, folder, true)}<article lang="${article.language}" dir="${article.language === "ar" ? "rtl" : "ltr"}"><h1>${escapeHtml(article.title)}</h1>${articleAuthorByline(article)}${cover}<div class="article-body">${bodyHtml}</div>${attachments ? `<h2>${article.language === "ar" ? "المرفقات" : "Attachments"}</h2><ul>${attachments}</ul>` : ""}${original}</article>` });
  };
  const updatePublishedAuthorship = (source, article) => {
    const schema = /(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/i;
    const match = source.match(schema);
    if (!match) throw new Error("Missing article structured data");
    const metadata = JSON.parse(match[2]);
    if (metadata["@type"] !== "Article") throw new Error("Unexpected article structured data");
    const bylinePattern = /<p class="byline(?: article-author-byline)?">[\s\S]*?<\/p>/i;
    if (!bylinePattern.test(source)) throw new Error("Missing article author line");
    metadata.author = articleAuthor;
    const byline = articleAuthorByline({ ...article, datePublished: article.datePublished || metadata.datePublished });
    source = source.replace(schema, (_, start, body, end) => `${start}${JSON.stringify(metadata).replace(/</g, "\\u003c")}${end}`);
    source = source.replace(bylinePattern, () => byline);
    source = source.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(article.title)} | ${escapeHtml(articleAuthor.name)}</title>`);
    if (!source.includes(".article-author-byline{")) source = source.replace("</style>", `${articleAuthorStyle}</style>`);
    return source;
  };
  authorButton.addEventListener("click", async () => {
    authorButton.disabled = true;
    let updated = 0;
    try {
      for (const repository of repositories) {
        setStatus(`جارٍ تحديث بيانات المؤلف في ${repository.name}…`);
        for (const folder of Object.keys(categoryNames)) {
          const catalog = await loadCatalog(repository, folder);
          for (const [filename, metadata] of Object.entries(catalog.entries)) {
            const path = `articles/${folder}/${articlePageName(filename, metadata)}`;
            const file = await readFile(repository, path);
            if (!file) continue;
            const source = updatePublishedAuthorship(base64ToText(file.content), metadata);
            await writeFile(repository, path, source, `Update article author: ${metadata.title}`, file);
            updated++;
          }
        }
      }
      setStatus(`تم تحديث بيانات المؤلف في ${updated} صفحة مقال. انتظري نشر GitHub Pages.`);
    } catch (error) { setStatus(`تعذر تحديث بيانات المؤلف: ${error.message}`, true); }
    finally { authorButton.disabled = false; }
  });
  const libraryIndexBlock = (prefix, showAuthorName = true, isDigitalChannel = false) => {
    const icons = { leadership: "fa-chess-king", "digital-transformation": "fa-code", ai: "fa-brain", epic: "fa-network-wired", "nuclear-medicine": "fa-atom" };
    const colors = { leadership: "#d4af37", "digital-transformation": "#22d3ee", ai: "#a78bfa", epic: "#60a5fa", "nuclear-medicine": "#34d399" };
    const order = isDigitalChannel ? ["leadership", "ai", "digital-transformation", "epic", "nuclear-medicine"] : Object.keys(categoryNames);
    const links = order.map((folder) => {
      const content = `<span class="publication-category-icon" aria-hidden="true"><i class="fa-solid ${icons[folder]}"></i></span><span class="publication-category-name">${escapeHtml(categoryName(folder, isDigitalChannel))}</span><span class="publication-category-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>`;
      const attributes = `class="publication-category-link" data-category="${folder}" style="--category-accent:${colors[folder]}"`;
      if (!showAuthorName) return `<button type="button" ${attributes} aria-disabled="true" onclick="alert(&quot;This button is deactivated because the linked articles contain the author's name.&quot;)">${content}</button>`;
      return `<a ${attributes} href="${prefix}${categoryPagePath(folder)}">${content}</a>`;
    }).join("\n");
    const navigation = `<nav class="publication-library${isDigitalChannel ? " channel-category-grid" : ""}" aria-label="Publication categories">${links}</nav>`;
    return `<!-- ARTICLE LIBRARY START -->
<style>
.knowledge-platform-intro{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:min(1280px,100%);margin:0 auto 46px;padding:0 12px;gap:18px 22px;direction:rtl;align-items:stretch}
.knowledge-platform-copy{display:flex;flex-direction:column;gap:18px;min-width:0;padding:clamp(20px,2.6vw,32px);border:1px solid #25354a;border-radius:20px;background:linear-gradient(145deg,#111d2d,#090f19);color:#d8e2f1;text-align:start;font-size:clamp(16px,1.55vw,18px);line-height:1.85}
.knowledge-platform-copy p{margin:0}.knowledge-platform-copy .author-signature{margin:auto 0 0;padding-top:20px;border-top:1px solid #334155;color:#d5e0ee;font-size:clamp(16px,1.75vw,19px);font-weight:600;line-height:1.75;min-block-size:190px}.author-signature strong{display:block;margin-bottom:10px;color:#e2c66c;font-size:clamp(20px,1.8vw,25px);line-height:1.4}.knowledge-platform-copy[lang="en"] .author-signature strong{white-space:nowrap}.publication-admin-mode .knowledge-platform-intro{display:none}
.knowledge-legacy{margin:0;padding:14px 18px;border-inline-start:2px solid #d4af37;border-radius:9px;background:#d4af3709;color:#e8d7aa;font-weight:500}.knowledge-legacy p+p{margin-top:12px}.knowledge-platform-copy[lang="en"] .knowledge-legacy{font-style:italic}
.channel-portfolio-link{display:grid;justify-items:center;gap:8px;width:min(860px,100%);margin:0 auto 38px;padding:20px 18px;text-align:center;color:#c8d5e5}.channel-portfolio-link p{margin:0;line-height:1.75;font-size:16px}.channel-portfolio-link a{display:inline-flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;padding:11px 20px;border:1px solid #d4af37;border-radius:999px;color:#e2c66c;background:#d4af370a;text-decoration:none;font-size:15px;font-weight:700;transition:background .2s,color .2s,transform .2s}.channel-portfolio-link a:hover,.channel-portfolio-link a:focus-visible{background:#d4af37;color:#101318;transform:translateY(-2px);outline:2px solid #e2c66c;outline-offset:3px}.publication-admin-mode .channel-portfolio-link{display:none}
.publication-intro.channel-site-heading{padding:52px 14px 36px!important;text-align:center}.publication-intro.channel-site-heading h1{max-width:1120px;margin:0 auto;white-space:normal;letter-spacing:0;text-transform:none;font-family:"Noto Kufi Arabic",Tahoma,Arial,sans-serif;font-size:clamp(25px,3.3vw,44px);line-height:1.6;font-weight:700;color:#f8fafc}.channel-site-heading .channel-heading-en{max-width:980px;margin:12px auto 0;color:#e2c66c;font-size:clamp(19px,2.3vw,30px);line-height:1.4;font-weight:750}.channel-site-heading .channel-topic-list{max-width:1050px;margin:20px auto 0;color:#d0dceb;font-size:clamp(15px,1.55vw,19px);line-height:1.9;font-weight:600}.channel-site-heading .channel-topic-list[lang=en]{margin-top:5px;color:#aebed2;font-size:clamp(14px,1.4vw,17px)}.channel-site-heading .channel-topic-list[lang=ar],.knowledge-platform-intro.has-legacy .knowledge-platform-copy[lang=ar],.channel-portfolio-link [lang=ar]{font-family:"Noto Sans Arabic",Tahoma,Arial,sans-serif}.knowledge-platform-intro.has-legacy .knowledge-platform-copy[lang=ar] .author-signature strong{font-family:"Noto Kufi Arabic",Tahoma,Arial,sans-serif;font-weight:700}@media(max-width:600px){.publication-intro.channel-site-heading{padding:30px 6px 26px!important}.channel-site-heading .channel-topic-list{line-height:1.8}}
.channel-site-heading .channel-heading-label{display:block;color:#d8e2f1;font-size:clamp(19px,2.2vw,29px);font-weight:550;margin-bottom:9px}.channel-site-heading .channel-heading-name{display:block;color:#e2c66c;font-size:clamp(26px,3.7vw,48px);font-weight:700;line-height:1.55}.channel-site-heading .channel-heading-en .channel-heading-label{font-size:clamp(16px,1.7vw,22px);margin-bottom:5px}.channel-site-heading .channel-heading-en .channel-heading-name{font-size:clamp(20px,2.3vw,30px);line-height:1.4;font-weight:800}
.publication-intro.channel-site-heading{width:min(1260px,100%);margin:0 auto 24px;padding:12px 12px 0!important}.channel-identity-glass{display:grid;grid-template-columns:minmax(0,1fr) minmax(140px,195px);gap:22px;align-items:center;padding:clamp(20px,3vw,34px);border:1px solid #d4af3755;border-radius:26px;background:radial-gradient(ellipse at 85% 12%,#d4af3712,transparent 45%),linear-gradient(135deg,#1b2a3fbb,#070d18c9);backdrop-filter:blur(20px);box-shadow:0 18px 56px #0005,inset 0 1px 0 #ffffff11}.channel-identity-text{min-width:0;text-align:center}.channel-site-heading .channel-heading-name{font-size:clamp(25px,3.3vw,43px)}.channel-site-heading .channel-heading-label{font-size:clamp(17px,1.9vw,25px)}.channel-site-heading .channel-heading-en{margin-top:8px}.channel-site-heading .channel-topic-list{margin-top:14px;font-size:clamp(14px,1.45vw,18px)}.channel-portrait{margin:0;justify-self:center;padding:5px;border:1px solid #d4af3788;border-radius:23px;background:linear-gradient(145deg,#d4af3726,#38bdf812);box-shadow:0 12px 30px #0007}.channel-portrait img{display:block;width:clamp(130px,14vw,184px);aspect-ratio:1;object-fit:cover;object-position:center;border-radius:18px}.channel-affiliations{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding-top:17px;border-top:1px solid #e2c66c30}.channel-affiliation{display:grid;place-items:center;min-height:91px;padding:9px;border:1px solid #ffffff19;border-radius:15px;background:linear-gradient(145deg,#ffffff0c,#ffffff03)}.channel-affiliation img{max-width:100%;max-height:74px;object-fit:contain;border-radius:7px}.channel-affiliation.is-city img{width:min(100%,190px);max-height:86px}.channel-category-heading{display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:10px 16px;margin:12px 0 17px;color:#ebf1f8;font-weight:800;font-size:clamp(19px,2vw,24px)}.channel-category-heading [lang=ar]{font-family:"Noto Kufi Arabic",sans-serif;color:#e2c66c}.channel-category-heading [lang=en]{font-size:clamp(16px,1.75vw,21px)}.publication-library.channel-category-grid{margin-bottom:44px}.channel-category-grid .publication-category-link{min-height:84px;background:linear-gradient(125deg,#253b54aa,#0d1727dd);backdrop-filter:blur(14px);box-shadow:0 12px 28px #0004,inset 0 1px 0 #ffffff0e}.knowledge-platform-intro.has-legacy .knowledge-platform-copy{background:linear-gradient(145deg,#1a2a3eb3,#090f19d9);backdrop-filter:blur(16px);box-shadow:0 12px 28px #0003}@media(max-width:760px){.channel-identity-glass{grid-template-columns:1fr;gap:14px;padding:20px 14px;border-radius:20px}.channel-portrait{grid-row:1}.channel-portrait img{width:116px}.channel-affiliations{grid-column:auto;gap:7px}.channel-affiliation{min-height:65px;padding:6px}.channel-affiliation img{max-height:52px}.channel-affiliation.is-city img{max-height:60px}.publication-intro.channel-site-heading{margin-bottom:18px;padding:6px 0 0!important}.channel-category-grid .publication-category-link{min-height:80px}}
.channel-portrait-stack{display:grid;justify-items:center;gap:10px}.channel-portrait-stack .channel-portrait img{width:clamp(125px,13vw,170px)}.channel-vision-mark{display:flex;align-items:center;gap:8px;padding:6px 9px;border:1px solid #ffffff20;border-radius:10px;background:#ffffff06;color:#d8e2f1;font-weight:750;font-size:12px;text-align:left;line-height:1.25}.channel-vision-mark img{width:48px;height:48px;object-fit:contain;border-radius:7px}.channel-affiliations{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.channel-affiliation{display:flex;align-items:center;justify-content:flex-start;gap:9px;min-height:96px;padding:12px;text-align:left;direction:ltr}.channel-affiliation>img,.channel-affiliation.is-city>img,.channel-affiliation.is-aihq>img{flex:0 0 74px;width:74px;height:74px;max-height:74px;object-fit:cover;border-radius:7px}.channel-credential{min-width:0;line-height:1.35}.channel-credential strong{display:block;color:#f1f5f9;font-weight:800;font-size:clamp(13px,1.18vw,16px)}.channel-credential small{display:block;margin-top:4px;color:#b8c6da;font-weight:550;font-size:12px}@media(max-width:1050px){.channel-affiliations{grid-template-columns:repeat(2,minmax(0,1fr))}.channel-affiliation{min-height:79px}}@media(max-width:760px){.channel-portrait-stack{grid-row:1}.channel-portrait-stack .channel-portrait img{width:116px}.channel-vision-mark img{width:39px;height:39px}.channel-affiliation{padding:10px;gap:8px}.channel-affiliation>img,.channel-affiliation.is-city>img,.channel-affiliation.is-aihq>img{flex-basis:58px;width:58px;height:58px;max-height:58px}.channel-credential strong{font-size:13px}.channel-credential small{font-size:11px}}@media(max-width:480px){.channel-affiliations{grid-template-columns:1fr}.channel-affiliation{min-height:66px}}
@supports(grid-template-rows:subgrid){.knowledge-platform-copy{display:grid;grid-row:span 3;grid-template-rows:subgrid;row-gap:18px}.knowledge-platform-intro.has-legacy .knowledge-platform-copy{grid-row:span 5}.knowledge-platform-copy .author-signature{margin:0;min-block-size:0}}
@media(max-width:1050px){.knowledge-platform-intro{grid-template-columns:1fr;padding:0 12px;gap:14px;margin-bottom:30px}.knowledge-platform-copy,.knowledge-platform-intro.has-legacy .knowledge-platform-copy{display:flex;grid-row:auto;gap:18px}.knowledge-platform-copy .author-signature{margin:7px 0 0;min-block-size:0}.knowledge-platform-copy[lang="en"] .author-signature strong{white-space:normal}}
.publication-library{display:grid;gap:14px;width:min(860px,100%);margin:0 auto 70px;padding:0 20px}
.publication-library.channel-category-grid{grid-template-columns:repeat(2,minmax(0,1fr));width:min(1100px,100%);column-gap:16px}.channel-category-grid .publication-category-link[data-category="digital-transformation"]{grid-column:1/-1}@media(max-width:760px){.publication-library.channel-category-grid{grid-template-columns:1fr}.channel-category-grid .publication-category-link[data-category="digital-transformation"]{grid-column:auto}}
button.publication-category-link{font:inherit;text-align:left;width:100%;cursor:pointer}
.publication-category-link{display:flex;align-items:center;gap:19px;min-height:96px;padding:18px 24px;color:#f8fafc;text-decoration:none;border:1px solid #25354a;border-left:3px solid var(--category-accent);border-radius:18px;background:linear-gradient(115deg,rgba(19,34,51,.92),rgba(6,13,25,.96));box-shadow:0 10px 28px #0003;transition:transform .2s,border-color .2s,background .2s}
.publication-category-link:hover,.publication-category-link:focus-visible{transform:translateY(-3px);border-color:var(--category-accent);background:linear-gradient(115deg,#1b3047,#0a1525);outline:2px solid var(--category-accent);outline-offset:2px}
.publication-category-icon{display:grid;place-items:center;flex:0 0 52px;height:52px;border:1px solid var(--category-accent);border-radius:15px;color:var(--category-accent);background:#080f1d;font-size:22px}
.publication-category-name{flex:1;font-size:clamp(17px,2.3vw,22px);font-weight:800;line-height:1.25;letter-spacing:.15px}
.publication-category-arrow{color:var(--category-accent);font-size:19px;flex:0 0 24px;text-align:center}
body:not(.publication-admin-mode) .category-section,body:not(.publication-admin-mode) .floating-category-nav,body:not(.publication-admin-mode) .gallery-heading,body:not(.publication-admin-mode) .channel-hero,body:not(.publication-admin-mode) .publication-intro p{display:none!important}
body.publication-admin-mode:has(.publication-library) .category-section,body.publication-admin-mode:has(.publication-library) .floating-category-nav,body.publication-admin-mode:has(.publication-library) .gallery-heading,body.publication-admin-mode:has(.publication-library) .channel-hero{display:none!important}
body:not(.publication-admin-mode) .publication-intro{padding:70px 20px 40px}
@media(max-width:600px){.publication-library{padding:0 12px;gap:12px}.publication-category-link{padding:14px;gap:12px;min-height:80px;border-radius:14px}.publication-category-icon{flex-basis:42px;height:42px;font-size:18px}.publication-category-arrow{font-size:16px}}
@media(prefers-reduced-motion:reduce){.publication-category-link{transition:none}}
</style>
<script>if(new URLSearchParams(location.search).get('admin')==='1'){document.body.classList.add('publication-admin-mode');}</script>
${isDigitalChannel ? `<div class="channel-category-heading"><span lang="ar" dir="rtl">أقسام المقالات</span><span lang="en">Explore Publications</span></div>${navigation}` : ""}
<section class="knowledge-platform-intro${isDigitalChannel ? " has-legacy" : ""}" aria-label="About the knowledge platform">
  <div class="knowledge-platform-copy" lang="ar" dir="rtl">
    <p>${isDigitalChannel ? escapeHtml(digitalChannelIntro.ar) : "تمثل هذه المنصة المعرفية امتدادًا لمسيرتي العلمية والمهنية والهندسية، وتضم مجموعة من مقالاتي العلمية والهندسية والبحثية والاستشارية المنشورة على صفحتي المهنية في LinkedIn. " + (showAuthorName ? "وتشكّل بوابة معرفية توثّق جانبًا من أعمالي وخبراتي وإنجازاتي، وتبرز التكامل بين المعرفة الطبية والخبرة الهندسية والتطبيق العملي." : "وتعكس هذه المقالات التكامل بين خبرتي المهنية ودراستي الأكاديمية في مرحلة الماجستير، وتوظيف المعرفة الطبية والهندسية في بناء رؤى وحلول تقنية مبتكرة.")}</p>
    ${isDigitalChannel ? `<p>${escapeHtml(digitalChannelIntro.archiveAr)}</p>` : ""}
    <p>${isDigitalChannel ? "تهدف هذه المنصة" : "وتهدف"} إلى إثراء المحتوى العلمي والمهني، ومشاركة المعرفة والخبرات والأفكار والرؤى المستقبلية، والمساهمة في التطوير والابتكار، وبناء جسور معرفية بين الطب والهندسة والذكاء الاصطناعي والتقنية والقيادة، بما يتوافق مع مستهدفات رؤية المملكة العربية السعودية 2030 وتطلعاتها نحو التحول الرقمي والريادة العالمية في الذكاء الاصطناعي والتقنيات المتقدمة.</p>
    ${isDigitalChannel ? `<blockquote class="knowledge-legacy"><p>${escapeHtml(digitalChannelLegacy.ar[0])}</p><p><strong>${escapeHtml(digitalChannelLegacy.ar[1])}</strong></p></blockquote>` : ""}
    <div class="author-signature">${showAuthorName ? "<strong>م. مي عبدالله حسن أبو السعود</strong>" : ""}مستشارة وقائدة في الذكاء الاصطناعي والتحول الرقمي<br>مهندسة برمجيات | باحثة في الذكاء الاصطناعي<br>أخصائية عليا وقائدة سابقة في الطب النووي<br>مصممة نظام Epic للطب النووي في JHAH</div>
  </div>
  <div class="knowledge-platform-copy" lang="en" dir="ltr">
    <p>${isDigitalChannel ? escapeHtml(digitalChannelIntro.en) : "This knowledge platform represents an extension of my academic, professional, and engineering journey, bringing together my scientific, engineering, research, and advisory articles published on my professional LinkedIn profile. " + (showAuthorName ? "It serves as a knowledge gateway documenting my work, expertise, and achievements, highlighting the integration of medical knowledge, engineering expertise, and practical application." : "These articles reflect the integration of my professional experience and master's-level academic studies, applying medical and engineering knowledge to develop innovative technical perspectives and solutions.")}</p>
    ${isDigitalChannel ? `<p>${escapeHtml(digitalChannelIntro.archiveEn)}</p>` : ""}
    <p>${isDigitalChannel ? "This platform" : "It"} aims to enrich scientific and professional content, share knowledge, expertise, ideas, and forward-looking perspectives, contribute to development and innovation, and build bridges between medicine, engineering, artificial intelligence, technology, and leadership, in alignment with the objectives of Saudi Vision 2030 and its aspirations for digital transformation and global leadership in artificial intelligence and advanced technologies.</p>
    ${isDigitalChannel ? `<blockquote class="knowledge-legacy"><p>${escapeHtml(digitalChannelLegacy.en[0])}</p><p><strong>${escapeHtml(digitalChannelLegacy.en[1])}</strong></p></blockquote>` : ""}
    <div class="author-signature">${showAuthorName ? "<strong>Eng. Mai Abdullah Hassan Abu Al Saud</strong>" : ""}AI &amp; Digital Transformation Advisor and Leader<br>Software Engineer | AI Researcher<br>Former Senior Nuclear Medicine Lead &amp; NM Epic Builder at JHAH</div>
  </div>
</section>
${isDigitalChannel ? `<aside class="channel-portfolio-link" aria-label="Personal website"><p lang="ar" dir="rtl">لمعرفة المزيد عن أبحاثي وخبراتي ومشاريعي، تفضلوا بزيارة موقعي الشخصي.</p><p lang="en" dir="ltr">To learn more about my research, expertise, and projects, please visit my personal website.</p><a href="${officialBase}"><span lang="ar" dir="rtl">زيارة موقعي الشخصي</span><span aria-hidden="true">|</span><span>Visit My Personal Website</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></aside>` : ""}
${isDigitalChannel ? "" : navigation}
<!-- ARTICLE LIBRARY END -->`;
  };
  const applyDigitalChannelIdentity = (source) => {
    if (!source.includes('id="digital-channel-arabic-fonts"')) source = source.replace(/<\/head>/i, '<link id="digital-channel-arabic-fonts" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@500;600;700&amp;family=Noto+Sans+Arabic:wght@400;500;600;700&amp;display=swap" />\n</head>');
    source = source.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(digitalChannelTitle)}</title>`);
    const description = `<meta name="description" content="${escapeHtml(digitalChannelDescription)}" />`;
    const descriptionPattern = /<meta\b[^>]*\bname=["']description["'][^>]*>/i;
    source = descriptionPattern.test(source) ? source.replace(descriptionPattern, description) : source.replace(/<\/head>/i, `${description}\n</head>`);
    const canonical = `<link rel="canonical" href="${digitalChannelBase}" />`;
    const canonicalPattern = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i;
    source = canonicalPattern.test(source) ? source.replace(canonicalPattern, canonical) : source.replace(/<\/head>/i, `${canonical}\n</head>`);
    const webSite = `<script id="digital-channel-schema" type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Mai Abu Al Saud Professional Digital Channel", url: digitalChannelBase, description: digitalChannelDescription }).replace(/</g, "\\u003c")}</script>`;
    const schemaPattern = /<script\b[^>]*id=["']digital-channel-schema["'][^>]*>[\s\S]*?<\/script>/i;
    source = schemaPattern.test(source) ? source.replace(schemaPattern, () => webSite) : source.replace(/<\/head>/i, `${webSite}\n</head>`);
    source = source.replace(/<header\b[^>]*\bid=["']site-header["'][^>]*>[\s\S]*?<\/header>/i, "");
    const asset = (filename, remotePath, alt) => `<img src="./index.images/${filename}" alt="${escapeHtml(alt)}" onerror="this.onerror=null;this.src='${officialBase}${remotePath}'">`;
    const credential = (className, filename, remotePath, alt, title, detail) => `<div class="channel-affiliation ${className}">${asset(filename, remotePath, alt)}<div class="channel-credential"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></div></div>`;
    const heading = `<section class="publication-intro channel-site-heading" id="publication-articles" aria-labelledby="publication-title"><div class="channel-identity-glass"><div class="channel-identity-text"><h1 id="publication-title" lang="ar" dir="rtl"><span class="channel-heading-label">الموقع الرسمي للمقالات العلمية والمهنية</span><span class="channel-heading-name">م. مي عبدالله حسن أبو السعود</span></h1><div class="channel-heading-en" lang="en" dir="ltr"><span class="channel-heading-label">Official Website for Scientific &amp; Professional Articles</span><span class="channel-heading-name">Eng. Mai Abdullah Hassan Abu Al Saud</span></div><div class="channel-topic-list" lang="ar" dir="rtl">مقالات في الصحة · الطب النووي · الذكاء الاصطناعي · هندسة البرمجيات · الحوكمة · الإدارة التنفيذية</div><div class="channel-topic-list" lang="en" dir="ltr">Healthcare · Nuclear Medicine · Artificial Intelligence · Software Engineering · Governance · Executive Management</div></div><div class="channel-portrait-stack"><figure class="channel-portrait">${asset("myphoto.jpg", "index.images/myphoto.jpg", "Eng. Mai Abdullah Hassan Abu Al Saud")}</figure><div class="channel-vision-mark">${asset("vision-2030.jpg", "Jana%20Al%20Saif/images/vision-2030.jpg", "Saudi Vision 2030")}<span>Saudi Vision<br>2030</span></div></div><div class="channel-affiliations" aria-label="Academic qualifications and professional training">${credential("is-city", "universitylogo.png", "index.images/universitylogo.png", "City St George’s, University of London", "MSc Computer Science with Software Engineering", "Master’s Candidate")}${credential("", "ksu.jpg", "index.images/ksu.jpg", "King Saud University", "BSc Radiology", "Nuclear Medicine")}${credential("is-aihq", "aihq_logo.png", "index.images/aihq_logo.png", "American Institute for Healthcare Quality", "CHQ & CPSO", "Healthcare Quality & Patient Safety")}${credential("", "kfupm.png", "index.images/kfupm.png", "King Fahd University of Petroleum & Minerals", "PMP Framework", "Project Management Training")}</div></div></section>`;
    return source.replace(/<section\b[^>]*\bid=["']publication-articles["'][^>]*>[\s\S]*?<\/section>/i, () => heading);
  };
  const updateLibraryIndex = async (repository) => {
    const path = pagePath(repository);
    const file = await readFile(repository, path);
    if (!file) throw new Error(`Missing ${path}`);
    let source = base64ToText(file.content);
    const isDigitalChannel = isChannelRepository(repository);
    // The existing channel homepage owns its layout and personal website link.
    if (isDigitalChannel && /<nav\b[^>]*\bclass=["'][^"']*\bpublication-library\b/.test(source)) return;
    const block = libraryIndexBlock(path.startsWith("html/") ? "../" : "./", repository.name !== "Final-Assignment-Web-Technologies-", isDigitalChannel);
    if (source.includes("<!-- ARTICLE LIBRARY START -->")) source = source.replace(/<!-- ARTICLE LIBRARY START -->[\s\S]*?<!-- ARTICLE LIBRARY END -->/, () => block);
    else {
      const mainEnd = source.indexOf("</main>");
      if (mainEnd < 0) throw new Error("Cannot locate the publication page content");
      source = source.slice(0, mainEnd) + block + "\n" + source.slice(mainEnd);
    }
    if (isDigitalChannel) source = applyDigitalChannelIdentity(source);
    await writeFile(repository, path, source, "Add publication category navigation", file);
  };
  const refreshCategory = async (repository, folder, source, catalog) => {
    const path = categoryPagePath(folder);
    const previous = await readFile(repository, path);
    const previews = new Map();
    // Preserve inline thumbnails by original URL when rebuilding the gallery.
    if (previous?.content) {
      const sourceHtml = base64ToText(previous.content);
      for (const match of sourceHtml.matchAll(/<img src="([^"]+)" srcset="(data:image\/jpeg;base64,[A-Za-z0-9+/=]+ 1x)"/g)) {
        previews.set(match[1], match[2]);
      }
    }
    const html = renderCategory(repository, folder, galleryEntries(source, folder), catalog.entries, previews);
    await writeFile(repository, path, html, `Update ${folder} publication index`, previous);
    const legacyPath = `articles/${folder}/index.html`;
    const legacy = await readFile(repository, legacyPath);
    if (legacy && base64ToText(legacy.content).includes('class="article-section-navigation"')) {
      const target = `../../${categoryPagePath(folder)}`;
      const redirect = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(categoryNames[folder])}</title><link rel="canonical" href="${digitalChannelBase}${categoryPagePath(folder)}"><meta http-equiv="refresh" content="0; url=${target}"></head><body><a href="${target}">Continue to ${escapeHtml(categoryNames[folder])}</a></body></html>`;
      await writeFile(repository, legacyPath, redirect, `Redirect old ${folder} index`, legacy);
    }
  };
  const refreshLibrary = async (repository, initialize = false, publishedCategory = null) => {
    const currentIndex = await readFile(repository, categoryPagePath("leadership"));
    if (!initialize && !currentIndex && !(await readFile(repository, `articles/leadership/index.html`))) return;
    const scriptSource = publishedCategory ? publishedCategory.source : base64ToText((await readFile(repository, repository.scriptPath)).content);
    const urls = [digitalChannelBase];
    const lastModified = new Map();
    for (const folder of Object.keys(categoryNames)) {
      const catalog = publishedCategory?.folder === folder ? publishedCategory.catalog : await loadCatalog(repository, folder);
      await refreshCategory(repository, folder, scriptSource, catalog);
      urls.push(`${digitalChannelBase}${categoryPagePath(folder)}`);
      const listedFiles = galleryEntries(scriptSource, folder);
      for (const [filename, metadata] of Object.entries(catalog.entries)) {
        if (!listedFiles.has(filename) || excludedPublicationImages.has(`articles/${folder}/${filename}`)) continue;
        const url = `${digitalChannelBase}articles/${folder}/${encodePath(articlePageName(filename, metadata))}`;
        urls.push(url);
        if (metadata.dateModified) lastModified.set(url, metadata.dateModified.slice(0, 10));
      }
    }
    if (repository === repositories[0]) {
      const sitemapEntry = (url) => `  <url><loc>${escapeHtml(url)}</loc>${lastModified.has(url) ? `<lastmod>${escapeHtml(lastModified.get(url))}</lastmod>` : ""}</url>`;
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(sitemapEntry).join("\n")}\n</urlset>\n`;
      await writeFile(repository, "articles/sitemap.xml", sitemap, "Update publication sitemap");
      await writeFile(repository, "sitemap.xml", sitemap, "Sync channel sitemap");
    }
    if (initialize || !currentIndex) await updateLibraryIndex(repository);
  };
  const isShortArticlePage = (page) => /^[a-z0-9-]{1,45}\.html$/i.test(page);
  const relocateArticleDocument = (source, folder, newPage) => {
    const canonical = `${digitalChannelBase}articles/${folder}/${encodePath(newPage)}`;
    const schema = /(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/i;
    const match = source.match(schema);
    if (!match) throw new Error("Missing article structured data");
    const metadata = JSON.parse(match[2]);
    if (metadata["@type"] !== "Article") throw new Error("Unexpected article structured data");
    metadata.mainEntityOfPage = canonical;
    if (metadata.url) metadata.url = canonical;
    return source.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}">`).replace(schema, (_, start, body, end) => `${start}${JSON.stringify(metadata).replace(/</g, "\\u003c")}${end}`);
  };
  const shortenPublishedLinks = async () => {
    if (!window.confirm("اختصار روابط المقالات السابقة في موقع المقالات؟ ستبقى الروابط القديمة صالحة وتحول الزائر إلى الرابط الجديد.")) return;
    shortenButton.disabled = true;
    let migrated = 0;
    try {
      for (const folder of Object.keys(categoryNames)) {
        const catalogs = await Promise.all(repositories.map((repository) => loadCatalog(repository, folder)));
        const filenames = new Set(catalogs.flatMap((catalog) => Object.keys(catalog.entries)));
        const modifiedCatalogs = new Set();
        for (const filename of filenames) {
          const available = catalogs.map((catalog, index) => ({ index, article: catalog.entries[filename] })).filter((entry) => entry.article);
          if (available.every(({ article }) => isShortArticlePage(articlePageName(filename, article)))) continue;
          const preferred = available.find(({ article }) => isShortArticlePage(articlePageName(filename, article)));
          const newPage = preferred ? articlePageName(filename, preferred.article) : createArticlePageName(available[0].article.title, filename);
          for (const catalog of catalogs) {
            if (Object.entries(catalog.entries).some(([image, metadata]) => image !== filename && articlePageName(image, metadata).toLowerCase() === newPage.toLowerCase())) throw new Error(`Short URL already in use: ${newPage}`);
          }
          for (const { index, article } of available) {
            const repository = repositories[index];
            const oldPage = articlePageName(filename, article);
            if (oldPage === newPage) continue;
            if (!/^[^/\\]+\.html$/i.test(oldPage)) throw new Error("Invalid existing article URL");
            setStatus(`جارٍ اختصار رابط المقال في ${repository.name}…`);
            const oldPath = `articles/${folder}/${oldPage}`;
            const newPath = `articles/${folder}/${newPage}`;
            const [oldFile, newFile] = await Promise.all([readFile(repository, oldPath), readFile(repository, newPath)]);
            if (newFile && !hasArticleCover(base64ToText(newFile.content), filename)) throw new Error(`Short URL already exists: ${newPage}`);
            const oldSource = oldFile ? base64ToText(oldFile.content) : "";
            const articleSource = hasArticleCover(oldSource, filename) ? oldSource : newFile ? base64ToText(newFile.content) : "";
            if (!articleSource) throw new Error(`Missing article: ${oldPage}`);
            await writeFile(repository, newPath, relocateArticleDocument(articleSource, folder, newPage), `Publish shortened article URL: ${newPage}`, newFile);
            const target = encodePath(newPage);
            const redirect = `<!doctype html><html lang="${article.language === "ar" ? "ar" : "en"}"><head><meta charset="utf-8"><title>${escapeHtml(article.title)}</title><link rel="canonical" href="${digitalChannelBase}articles/${folder}/${target}"><meta http-equiv="refresh" content="0; url=${target}"></head><body><a href="${target}">${article.language === "ar" ? "انتقل إلى المقال" : "Continue to the article"}</a></body></html>`;
            await writeFile(repository, oldPath, redirect, "Redirect previous article URL", oldFile);
            catalogs[index].entries[filename] = { ...article, page: newPage };
            modifiedCatalogs.add(index);
            await removeFromMasterSitemap(repository, `${digitalChannelBase}articles/${folder}/${encodePath(oldPage)}`);
            migrated++;
          }
        }
        for (const index of modifiedCatalogs) {
          const catalog = catalogs[index];
          await writeFile(repositories[index], catalog.path, JSON.stringify(catalog.entries, null, 2) + "\n", `Register shortened ${folder} article URLs`, catalog.file);
        }
      }
      for (const repository of repositories) await refreshLibrary(repository, true);
      setStatus(migrated ? `تم اختصار ${migrated} رابطًا مع الحفاظ على الروابط القديمة وتحديث الفهارس.` : "روابط المقالات الحالية مختصرة بالفعل.");
    } catch (error) { setStatus(`تعذر إكمال اختصار الروابط: ${error.message}. يمكنك إعادة المحاولة.`, true); }
    finally { shortenButton.disabled = false; }
  };
  shortenButton.addEventListener("click", shortenPublishedLinks);
  recoveryButton.addEventListener("click", async () => {
    recoveryButton.disabled = true;
    try {
      const [repository] = repositories;
      if (!isChannelRepository(repository) || repositories.length !== 1) {
        throw new Error("Recovery is restricted to Digital Channel");
      }
      await loadGalleryExclusions();
      const branch = encodeURIComponent(defaultBranches.get(repository.name));
      const [tree, scriptFile] = await Promise.all([
        githubRequest(`${repositoryRoot(repository)}/git/trees/${branch}?recursive=1`),
        readFile(repository, repository.scriptPath),
      ]);
      if (tree.truncated || !scriptFile) throw new Error("Unable to verify all publication files");
      const files = new Set(tree.tree.filter(({ type }) => type === "blob").map(({ path }) => path));
      const originalSource = base64ToText(scriptFile.content);
      let source = originalSource;
      const updates = [];
      const titles = [];
      for (const folder of Object.keys(galleryKeys)) {
        const path = categoryPagePath(folder);
        const [catalog, indexFile] = await Promise.all([loadCatalog(repository, folder), readFile(repository, path)]);
        if (!catalog.file || !indexFile) continue;
        const index = base64ToText(indexFile.content);
        const parse = (html) => new DOMParser().parseFromString(html, "text/html");
        const selector = `ul[data-publication-gallery="${folder}"]`;
        const gallery = parse(index).querySelector(selector);
        if (!gallery) throw new Error(`Missing publication gallery: ${path}`);
        const listed = new Set([...gallery.querySelectorAll("a[href]")].map((link) =>
          new URL(link.getAttribute("href"), digitalChannelBase + path).pathname
        ));
        const registered = galleryEntries(source, folder);
        const cards = [];
        for (const [filename, article] of Object.entries(catalog.entries)) {
          if (!article?.title || !article.page || filename.includes("/")) continue;
          const coverPath = `articles/${folder}/${filename}`;
          const pagePath = `articles/${folder}/${article.page}`;
          const url = new URL(encodePath(pagePath), digitalChannelBase).pathname;
          if (listed.has(url) || excludedPublicationImages.has(coverPath) || !files.has(coverPath) || !files.has(pagePath)) continue;
          if (!registered.has(filename)) {
            source = addImageToGalleryScript(source, folder, filename);
            if (!galleryEntries(source, folder).has(filename)) throw new Error(`Could not register ${filename}`);
          }
          const rendered = renderCategory(repository, folder, new Set([filename]), catalog.entries);
          const card = parse(rendered).querySelector(`${selector} > li.card`);
          if (!card) throw new Error(`Could not prepare the card for ${article.title}`);
          cards.push(card.outerHTML);
          listed.add(url);
          titles.push(`${categoryNames[folder]} | ${article.title}`);
        }
        if (!cards.length) continue;
        const tag = `data-publication-gallery="${folder}"`;
        const start = index.indexOf(tag);
        const insert = index.indexOf(">", start) + 1;
        if (start < 0 || insert <= start) throw new Error(`Could not locate the card list in ${path}`);
        const updated = index.slice(0, insert) + "\n" + cards.join("\n") + "\n" + index.slice(insert);
        updates.push({ path, indexFile, updated });
      }
      if (!titles.length) {
        setStatus("لا توجد بطاقات قابلة للاستعادة في الفهارس الحالية.");
        return;
      }
      if (!window.confirm(`استعادة ${titles.length} بطاقة في Digital Channel فقط؟\n\n${titles.join("\n")}\n\nلن تتغير صفحات المقالات أو الصور أو تواريخ النشر.`)) {
        setStatus("أُغلقت المعاينة دون إجراء تغييرات.");
        return;
      }
      if (source !== originalSource) {
        await writeFile(repository, repository.scriptPath, source, "Restore missing publication cover registrations", scriptFile);
      }
      for (const { path, updated, indexFile } of updates) {
        await writeFile(repository, path, updated, "Restore missing article cards", indexFile);
      }
      setStatus(`تمت استعادة ${titles.length} بطاقة. تظهر البطاقات بعد اكتمال نشر GitHub Pages.`);
    } catch (error) {
      setStatus(`تعذر إكمال الاستعادة: ${error.message}. أعيدي المعاينة للتحقق مما تبقى.`, true);
    } finally {
      recoveryButton.disabled = false;
    }
  });

  libraryButton.addEventListener("click", async () => {
    libraryButton.disabled = true;
    try {
      for (const repository of repositories) {
        setStatus(`جارٍ إعداد أقسام المقالات في ${repository.name}…`);
        await refreshLibrary(repository, true);
      }
      setStatus("تم إعداد صفحات الأقسام. بعد النشر افتحي صفحة المقالات للتصفح.");
    } catch (error) {
      setStatus(`تعذر إعداد المكتبة: ${error.message}`, true);
    } finally {
      libraryButton.disabled = false;
    }
  });

  // Drafts include selected files and stay in this browser's IndexedDB until publication.
  const draftRequest = (method, value) => new Promise((resolve, reject) => {
    const request = indexedDB.open("mai-publication-drafts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts", { keyPath: "id" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction("drafts", ["put", "delete"].includes(method) ? "readwrite" : "readonly");
      const operation = transaction.objectStore("drafts")[method](...(value === undefined ? [] : [value]));
      transaction.oncomplete = () => { db.close(); resolve(operation.result); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
      transaction.onabort = () => { db.close(); reject(transaction.error || new Error("Draft storage failed")); };
    };
  });

  const validateAsset = (file, imageOnly = false) => {
    const extensions = imageOnly ? /\.(?:png|jpe?g|webp|gif|avif)$/i : /\.(?:pdf|txt|docx)$/i;
    if (!extensions.test(file.name) || file.size > 10 * 1024 * 1024 || file.size === 0) {
      throw new Error("اختاري ملفًا مدعومًا لا يتجاوز 10 MB.");
    }
  };
  const validateCoverAsset = (file) => {
    if (!isVideoFilename(file.name)) { validateAsset(file, true); return; }
    if (file.size === 0 || file.size > 25 * 1024 * 1024) throw new Error("اختاري فيديو MP4 أو WebM لا يتجاوز 25 MB.");
  };
  const gitBlobSha = async (bytes) => {
    const header = new TextEncoder().encode(`blob ${bytes.length}\0`);
    const gitBlob = new Uint8Array(header.length + bytes.length);
    gitBlob.set(header);
    gitBlob.set(bytes, header.length);
    return [...new Uint8Array(await crypto.subtle.digest("SHA-1", gitBlob))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  const matchingGalleryImages = async (folder, bytes) => {
    const repository = repositories[0];
    const branch = encodeURIComponent(defaultBranches.get(repository.name));
    const [tree, script] = await Promise.all([
      githubRequest(`${repositoryRoot(repository)}/git/trees/${branch}?recursive=1`),
      readFile(repository, repository.scriptPath),
    ]);
    if (tree.truncated) throw new Error("تعذر التحقق من الصور الموجودة في المستودع.");
    const sha = await gitBlobSha(bytes);
    const files = new Map(tree.tree.map((file) => [file.path, file]));
    return [...galleryEntries(base64ToText(script.content), folder)].filter((filename) => {
      const path = `articles/${folder}/${filename}`;
      return !excludedPublicationImages.has(path) && files.get(path)?.sha === sha;
    });
  };
  const writeBinaryFile = async (repository, path, file) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const current = await readFile(repository, path);
    if (current && await gitBlobSha(bytes) === current.sha) return;
    await githubRequest(`${repositoryRoot(repository)}/contents/${encodePath(path)}`, {
      method: "PUT",
      body: JSON.stringify({ message: `Publish asset ${path.split("/").pop()}`, content: bytesToBase64(bytes), branch: defaultBranches.get(repository.name), ...(current ? { sha: current.sha } : {}) }),
    });
  };
  const copyArticleAsset = async (repository, sourcePath, targetPath) => {
    let sourceRepository = repository;
    let source = await readFile(repository, sourcePath);
    if (!source) { sourceRepository = repositories[0]; source = await readFile(sourceRepository, sourcePath); }
    if (!source) throw new Error(`Missing article asset: ${sourcePath}`);
    const target = await readFile(repository, targetPath);
    if (target?.sha === source.sha) return;
    if (target) throw new Error(`An image or attachment with a different content already exists: ${targetPath}`);
    const blob = await githubRequest(`${repositoryRoot(sourceRepository)}/git/blobs/${source.sha}`);
    await githubRequest(`${repositoryRoot(repository)}/contents/${encodePath(targetPath)}`, {
      method: "PUT",
      body: JSON.stringify({ message: `Copy article asset ${targetPath.split("/").pop()}`, content: blob.content.replace(/\s/g, ""), branch: defaultBranches.get(repository.name) }),
    });
  };
  const registerCover = async (repository, folder, filename, previousFolder = null) => {
    const script = await readFile(repository, repository.scriptPath);
    let source = base64ToText(script.content);
    if (previousFolder && previousFolder !== folder) source = removeImageFromCategory(source, previousFolder, filename);
    if (!galleryEntries(source, folder).has(filename)) source = addImageToGalleryScript(source, folder, filename);
    source = prioritizeGallery(source, folder);
    await writeFile(repository, repository.scriptPath, source, `Register ${folder} article image`, script);
    return source;
  };
  const redirectMovedArticle = async (repository, oldFolder, oldPage, newFolder, newPage, article) => {
    if (!oldPage) return;
    const target = `../${newFolder}/${encodePath(newPage)}`;
    const canonical = `${digitalChannelBase}articles/${newFolder}/${encodePath(newPage)}`;
    const redirect = `<!doctype html><html lang="${article.language === "ar" ? "ar" : "en"}"><head><meta charset="utf-8"><title>${escapeHtml(article.title)}</title><link rel="canonical" href="${escapeHtml(canonical)}"><meta http-equiv="refresh" content="0; url=${escapeHtml(target)}"></head><body><a href="${escapeHtml(target)}">${article.language === "ar" ? "انتقل إلى المقال" : "Continue to the article"}</a></body></html>`;
    await writeFile(repository, `articles/${oldFolder}/${oldPage}`, redirect, "Redirect moved article to its new category");
    await removeFromMasterSitemap(repository, `${digitalChannelBase}articles/${oldFolder}/${encodePath(oldPage)}`);
  };
  const openArticleEditor = async (folder, filename, imageUrl, savedDraft = null) => {
    if (document.querySelector(".article-editor-dialog")) return;
    const existingImage = savedDraft ? savedDraft.existingImage : Boolean(filename);
    let originalFolder = savedDraft?.originalFolder || (existingImage ? folder : null);
    let originalPageName = savedDraft?.originalPageName || "";
    const draftId = savedDraft?.id || (existingImage ? `${folder}/${filename}` : `new-${crypto.randomUUID()}`);
    let coverFile = savedDraft?.coverFile || null;
    let coverName = savedDraft?.filename || filename || "";
    let previousAttachments = savedDraft?.attachments || [];
    let pendingAttachments = savedDraft?.pendingAttachments || [];
    let inlineImages = savedDraft?.inlineImages || [];
    const inlinePreviewUrls = new Map();
    let imageInsertionRange = null;
    let pageName = savedDraft?.page || "";
    let previewUrl = "";
    const dialog = document.createElement("dialog");
    dialog.className = "article-editor-dialog";
    dialog.style.cssText = "width:min(900px,95vw);max-height:94vh;overflow:auto;background:#0b1528;color:#fff;border:1px solid #475569;border-radius:16px;padding:24px;";
    dialog.innerHTML = `<style>.article-editor-dialog::backdrop{background:#000b}.article-editor-dialog form{display:grid;gap:16px}.article-editor-dialog input:not([type=file]),.article-editor-dialog textarea,.article-editor-dialog select,.article-editor-dialog [contenteditable]{display:block;width:100%;margin-top:6px;padding:12px;background:#111f34;color:#f8fafc;border:1px solid #475569;border-radius:9px;font:inherit}.article-editor-dialog [contenteditable]{min-height:260px;outline-color:#38bdf8;overflow-wrap:anywhere}.article-editor-dialog [contenteditable] ul,.article-editor-dialog [contenteditable] ol{padding-inline-start:32px}.article-editor-dialog .editor-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}.article-editor-dialog label{font-weight:700}.article-editor-dialog .toolbar,.article-editor-dialog .editor-actions{display:flex;flex-wrap:wrap;gap:7px}.article-editor-dialog .toolbar button{background:#22344d;color:#fff;border:1px solid #475569;border-radius:6px;padding:8px 12px;cursor:pointer;font:inherit}.article-editor-dialog .editor-preview{padding:20px;border:1px solid #475569;border-radius:12px;background:#071121;overflow-wrap:anywhere}.article-editor-dialog [hidden]{display:none!important}</style>
<form dir="rtl"><h2>Write an Article · نشر المقال</h2>
<label>عنوان المقال<input name="title" required maxlength="300" dir="auto" placeholder="Article title"></label>
<div class="editor-grid"><label>التصنيف<select name="category">${Object.entries(categoryNames).map(([key, name]) => `<option value="${key}">${escapeHtml(name)}</option>`).join("")}</select></label><label>التخصص<input name="specialty" maxlength="150" dir="auto" placeholder="e.g. Clinical AI Safety"></label><label>لغة المقال<select name="language"><option value="en">English</option><option value="ar">العربية</option></select></label><label>تاريخ النشر<input name="date" type="date" required></label></div>
<label>الصورة أو الفيديو الرئيسي<img data-cover-preview alt="صورة المقال" style="display:block;width:100%;max-height:240px;object-fit:contain;margin:10px 0" hidden><video data-cover-video-preview controls playsinline preload="metadata" style="display:block;width:100%;max-height:280px;object-fit:contain;margin:10px 0" hidden></video><input name="cover" type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.mp4,.webm" ${existingImage ? "hidden" : ""}></label>
<label id="rich-text-label">نص المقال</label><div class="toolbar" role="toolbar" aria-label="تنسيق النص"><button type="button" data-command="bold"><b>B</b></button><button type="button" data-command="italic"><i>I</i></button><button type="button" data-command="underline"><u>U</u></button><button type="button" data-command="formatBlock" data-value="h2">H2</button><button type="button" data-command="formatBlock" data-value="h3">H3</button><button type="button" data-command="insertUnorderedList">• List</button><button type="button" data-command="insertOrderedList">1. List</button><button type="button" data-command="formatBlock" data-value="blockquote">Quote</button><button type="button" data-command="createLink">Link</button><button type="button" data-insert-image style="border-color:#38bdf8;color:#bae6fd">إدراج صورة داخل المقال</button><button type="button" data-command="removeFormat">Clear</button></div><input name="inlineImage" type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.avif" hidden><div data-body contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="rich-text-label" dir="auto"></div>
<label>تحميل النص من ملف TXT<input name="textFile" type="file" accept=".txt,text/plain"></label>
<label>المرفقات (PDF، TXT، DOCX)<input name="attachments" type="file" multiple accept=".pdf,.txt,.docx"></label><div data-attachment-list></div>
<label>الكلمات المفتاحية (Keywords)<input name="keywords" maxlength="500" dir="auto" placeholder="Artificial Intelligence, EPIC, Nuclear Medicine"></label><label>وصف المقال لمحركات البحث (Meta Description)<textarea name="description" maxlength="300" rows="3" dir="auto" placeholder="اختياري، يُولّد تلقائيًا من النص إذا ترك فارغًا"></textarea></label><label>رابط المقال الأصلي في LinkedIn<input name="linkedinUrl" type="url" dir="ltr" placeholder="https://www.linkedin.com/..."></label>
<div data-preview class="editor-preview" hidden></div><p role="status" aria-live="polite"></p><div class="editor-actions"><button type="button" class="admin-login-button" data-preview-button>معاينة</button><button type="button" class="admin-login-button" data-save>حفظ كمسودة</button><button class="admin-login-button" type="submit">نشر المقال في موقع المقالات</button><button class="admin-login-button" type="button" data-cancel>إغلاق</button></div></form>`;
    document.body.appendChild(dialog);
    const form = dialog.querySelector("form");
    const editor = form.querySelector("[data-body]");
    const preview = form.querySelector("[data-preview]");
    dialog.querySelector("style").textContent += `.article-editor-dialog [data-body] img,.article-editor-dialog [data-preview] img{display:block;width:auto;height:auto;max-width:100%;max-height:420px;object-fit:contain;margin:16px auto;border-radius:10px;}`;
    const coverPreview = form.querySelector("[data-cover-preview]");
    const coverVideoPreview = form.querySelector("[data-cover-video-preview]");
    const statusLine = form.querySelector('[role="status"]');
    const publishButton = form.querySelector('[type="submit"]');
    const closeButton = form.querySelector("[data-cancel]");
    const saveButton = form.querySelector("[data-save]");
    let busy = false;
    const setBusy = (value) => { busy = value; publishButton.disabled = value; saveButton.disabled = value; closeButton.disabled = value; };
    const showCover = () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = coverFile ? URL.createObjectURL(coverFile) : "";
      const url = previewUrl || imageUrl || savedDraft?.imageUrl || "";
      const video = isVideoFilename(coverName);
      coverPreview.hidden = !url || video;
      coverVideoPreview.hidden = !url || !video;
      if (url && video) { coverPreview.removeAttribute("src"); coverVideoPreview.src = url; }
      else if (url) { coverVideoPreview.pause(); coverVideoPreview.removeAttribute("src"); coverPreview.src = url; }
    };
    const inlineImagePreviewUrl = (asset) => {
      if (!inlinePreviewUrls.has(asset.filename)) inlinePreviewUrls.set(asset.filename, URL.createObjectURL(asset.file));
      return inlinePreviewUrls.get(asset.filename);
    };
    const hydrateInlineImages = (container) => {
      for (const image of container.querySelectorAll("img")) {
        const reference = image.getAttribute("data-article-image") || image.getAttribute("src");
        if (!isArticleMediaPath(reference)) continue;
        const filename = reference.split("/").pop();
        const pending = inlineImages.find((asset) => asset.filename === filename);
        image.setAttribute("data-article-image", reference);
        image.src = pending ? inlineImagePreviewUrl(pending) : `${digitalChannelBase}articles/${originalFolder || form.elements.category.value}/${encodePath(reference)}`;
      }
    };
    const attachmentList = () => {
      const list = form.querySelector("[data-attachment-list]");
      list.replaceChildren();
      for (const candidate of [...previousAttachments, ...pendingAttachments]) {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;justify-content:space-between;gap:10px;padding:6px";
        const label = document.createElement("span"); label.textContent = candidate.label;
        const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "إزالة";
        remove.onclick = () => { previousAttachments = previousAttachments.filter((item) => item !== candidate); pendingAttachments = pendingAttachments.filter((item) => item !== candidate); attachmentList(); };
        row.append(label, remove); list.append(row);
      }
    };
    const fillForm = (entry) => {
      form.elements.title.value = entry.title || "";
      form.elements.category.value = entry.folder || folder || "leadership";
      form.elements.specialty.value = entry.specialty || "";
      form.elements.language.value = entry.language || "en";
      form.elements.date.value = (entry.datePublished || new Date().toISOString()).slice(0, 10);
      form.elements.keywords.value = (entry.keywords || []).join(", ");
      form.elements.description.value = entry.description || "";
      form.elements.linkedinUrl.value = entry.linkedinUrl || "";
      editor.innerHTML = sanitizeArticleHtml(entry.bodyHtml || "");
      hydrateInlineImages(editor);
      editor.dir = form.elements.language.value === "ar" ? "rtl" : "ltr";
      showCover(); attachmentList();
    };
    const readForm = () => {
      const bodyHtml = sanitizeArticleHtml(editor.innerHTML);
      const bodyDoc = new DOMParser().parseFromString(bodyHtml, "text/html");
      const usedMedia = new Set([...bodyDoc.body.querySelectorAll("img[src]")].map((image) => image.getAttribute("src")));
      return { id: draftId, existingImage, originalFolder, originalPageName, folder: form.elements.category.value, filename: coverName, imageUrl: imageUrl || savedDraft?.imageUrl || "", coverFile, title: form.elements.title.value.trim(), bodyHtml, specialty: form.elements.specialty.value.trim(), language: form.elements.language.value, datePublished: form.elements.date.value, keywords: [...new Set(form.elements.keywords.value.split(/[,،]/).map((word) => word.trim()).filter(Boolean))], description: form.elements.description.value.trim(), linkedinUrl: form.elements.linkedinUrl.value.trim(), attachments: previousAttachments, pendingAttachments, inlineImages: inlineImages.filter((asset) => usedMedia.has(`media/${asset.filename}`)), page: pageName, updatedAt: new Date().toISOString() };
    };
    form.elements.category.disabled = false;
    fillForm(savedDraft || {});
    closeButton.onclick = () => dialog.close();
    dialog.addEventListener("cancel", (event) => { if (busy) event.preventDefault(); });
    dialog.addEventListener("close", () => { if (previewUrl) URL.revokeObjectURL(previewUrl); inlinePreviewUrls.forEach((url) => URL.revokeObjectURL(url)); dialog.remove(); });
    form.elements.language.onchange = () => { editor.dir = form.elements.language.value === "ar" ? "rtl" : "ltr"; };
    form.querySelectorAll("[data-command]").forEach((button) => {
      button.addEventListener("mousedown", (event) => event.preventDefault());
      button.addEventListener("click", () => {
        const command = button.dataset.command;
        const value = command === "createLink" ? window.prompt("رابط يبدأ بـ https://") : button.dataset.value;
        if (command === "createLink" && (!value || !/^https?:\/\//i.test(value))) return;
        editor.focus(); document.execCommand(command, false, value || null);
      });
    });
    const insertImageButton = form.querySelector("[data-insert-image]");
    insertImageButton.addEventListener("mousedown", (event) => event.preventDefault());
    insertImageButton.onclick = () => {
      const selection = window.getSelection();
      imageInsertionRange = selection?.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer) ? selection.getRangeAt(0).cloneRange() : null;
      form.elements.inlineImage.click();
    };
    form.elements.inlineImage.onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        validateAsset(file, true);
        const alt = window.prompt("وصف الصورة لمحركات البحث والقارئ (اختياري)", "") || "";
        const asset = { filename: `${crypto.randomUUID()}-${safeFilename(file.name)}`, file };
        inlineImages.push(asset);
        const image = document.createElement("img");
        image.setAttribute("data-article-image", `media/${asset.filename}`);
        image.src = inlineImagePreviewUrl(asset);
        image.alt = alt;
        editor.focus();
        const range = imageInsertionRange && editor.contains(imageInsertionRange.commonAncestorContainer) ? imageInsertionRange : document.createRange();
        if (range !== imageInsertionRange) { range.selectNodeContents(editor); range.collapse(false); }
        else range.collapse(false);
        range.insertNode(image);
        range.setStartAfter(image);
        range.collapse(true);
        const lineBreak = document.createElement("br");
        range.insertNode(lineBreak);
        range.setStartAfter(lineBreak);
        range.collapse(true);
        const selection = window.getSelection();
        selection.removeAllRanges(); selection.addRange(range);
        statusLine.textContent = "تم إدراج الصورة داخل نص المقال.";
      } catch (error) { statusLine.textContent = error.message; }
      finally { event.target.value = ""; imageInsertionRange = null; }
    };
    editor.addEventListener("paste", (event) => {
      event.preventDefault();
      const pasted = event.clipboardData.getData("text/html");
      const safe = pasted ? sanitizeArticleHtml(pasted) : escapeHtml(event.clipboardData.getData("text/plain")).replace(/\r?\n/g, "<br>");
      document.execCommand("insertHTML", false, safe);
    });
    form.elements.textFile.onchange = async (event) => {
      if (!event.target.files[0]) return;
      const text = await event.target.files[0].text();
      editor.innerHTML = text.split(/\n\s*\n/).map((part) => `<p>${escapeHtml(part).replace(/\r?\n/g, "<br>")}</p>`).join("");
    };
    form.elements.cover.onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      try { validateCoverAsset(file); coverFile = file; coverName = safeFilename(file.name); showCover(); statusLine.textContent = ""; }
      catch (error) { statusLine.textContent = error.message; event.target.value = ""; }
    };
    form.elements.attachments.onchange = (event) => {
      try {
        for (const file of event.target.files) validateAsset(file);
        pendingAttachments.push(...[...event.target.files].map((file, index) => ({ file, filename: `${index}-${safeFilename(file.name)}`, label: file.name })));
        attachmentList(); statusLine.textContent = "";
      } catch (error) { statusLine.textContent = error.message; }
      event.target.value = "";
    };
    form.querySelector("[data-preview-button]").onclick = () => {
      const entry = readForm();
      preview.innerHTML = `<h2>${escapeHtml(entry.title || "معاينة المقال")}</h2><p>${escapeHtml(entry.description || plainArticleText(entry.bodyHtml).slice(0, 155))}</p><div dir="${entry.language === "ar" ? "rtl" : "ltr"}">${entry.bodyHtml}</div>`;
      hydrateInlineImages(preview);
      preview.hidden = !preview.hidden;
    };
    saveButton.onclick = async () => {
      setBusy(true);
      try { await draftRequest("put", readForm()); statusLine.textContent = "تم حفظ المسودة على هذا المتصفح."; }
      catch (error) { statusLine.textContent = `تعذر حفظ المسودة: ${error.message}`; }
      finally { setBusy(false); }
    };
    dialog.showModal();
    setBusy(true);
    try {
      let localDraft = savedDraft;
      if (!localDraft && existingImage) {
        try { localDraft = await draftRequest("get", draftId); }
        catch (_) { statusLine.textContent = "المسودات المحلية غير متاحة في هذا المتصفح."; }
      }
      if (localDraft) {
        coverFile = localDraft.coverFile || null; coverName = localDraft.filename; previousAttachments = localDraft.attachments || []; pendingAttachments = localDraft.pendingAttachments || []; inlineImages = localDraft.inlineImages || []; pageName = localDraft.page || ""; originalFolder = localDraft.originalFolder || originalFolder; originalPageName = localDraft.originalPageName || (existingImage ? pageName : ""); fillForm(localDraft);
      } else if (existingImage) {
        const catalog = await loadCatalog(repositories[0], originalFolder);
        const previous = catalog.entries[filename];
        if (previous) {
          pageName = articlePageName(filename, previous);
          originalPageName = pageName;
          const existingPage = await readFile(repositories[0], `articles/${originalFolder}/${pageName}`);
          const parsed = existingPage ? new DOMParser().parseFromString(base64ToText(existingPage.content), "text/html") : null;
          previousAttachments = previous.attachments || [];
          fillForm({ ...previous, folder: originalFolder, bodyHtml: parsed?.querySelector(".article-body")?.innerHTML || "" });
        }
      }
    } catch (error) { statusLine.textContent = `تعذر تحميل بيانات المقال: ${error.message}`; }
    finally { setBusy(false); }
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const entry = readForm();
      if (!entry.title || !plainArticleText(entry.bodyHtml) || !entry.filename || !entry.datePublished) { statusLine.textContent = "أضيفي عنوان المقال ونصه وغلافه وتاريخ النشر."; return; }
      if (entry.linkedinUrl && !isLinkedInUrl(entry.linkedinUrl)) { statusLine.textContent = "أدخلي رابط LinkedIn أو رابط lnkd.in صالحًا."; return; }
      const moving = Boolean(entry.originalFolder && entry.originalFolder !== entry.folder);
      if (moving && !window.confirm(`نقل المقال من ${categoryNames[entry.originalFolder]} إلى ${categoryNames[entry.folder]} في موقع المقالات؟ سيظل الرابط السابق يعمل بالتحويل إلى القسم الجديد.`)) return;
      setBusy(true);
      let draftSaved = false;
      try {
        const primaryCatalog = await loadCatalog(repositories[0], entry.folder);
        const primaryOriginalCatalog = moving ? await loadCatalog(repositories[0], entry.originalFolder) : null;
        if (!entry.existingImage && entry.coverFile && !entry.page) {
          const matches = await matchingGalleryImages(entry.folder, new Uint8Array(await entry.coverFile.arrayBuffer()));
          if (matches.some((filename) => primaryCatalog.entries[filename])) {
            throw new Error("هذه الصورة مرتبطة بمقال منشور بالفعل. افتحي المقال من زر إضافة / تعديل المقال أو اختاري صورة أخرى.");
          }
          if (matches.length) { coverName = matches[0]; entry.filename = coverName; }
        }
        const originalArticle = primaryOriginalCatalog?.entries[entry.filename];
        if (originalArticle) originalPageName = articlePageName(entry.filename, originalArticle);
        if (moving) {
          const targetCatalogs = await Promise.all(repositories.map((repository) => loadCatalog(repository, entry.folder)));
          for (const catalog of targetCatalogs) {
            const targetArticle = catalog.entries[entry.filename];
            if (targetArticle && targetArticle.movedFrom?.folder !== entry.originalFolder) throw new Error("توجد صورة مرتبطة بمقال آخر في القسم الجديد، لذلك لم يُستبدل المقال.");
          }
        }
        pageName = primaryCatalog.entries[entry.filename] ? articlePageName(entry.filename, primaryCatalog.entries[entry.filename]) : (originalPageName || pageName || createArticlePageName(entry.title, entry.filename));
        if (moving) {
          for (const repository of repositories) {
            const catalog = await loadCatalog(repository, entry.folder);
            if (Object.entries(catalog.entries).some(([image, metadata]) => image !== entry.filename && articlePageName(image, metadata) === pageName)) throw new Error("رابط المقال مستخدم بالفعل في القسم الجديد.");
            const targetFile = await readFile(repository, `articles/${entry.folder}/${pageName}`);
            if (targetFile) {
              const existingSource = base64ToText(targetFile.content);
              const isSameArticle = hasArticleCover(existingSource, entry.filename);
              const isPreviousRedirect = existingSource.includes(`rel="canonical" href="${digitalChannelBase}articles/${entry.originalFolder}/${encodePath(originalPageName || pageName)}"`) && existingSource.includes('http-equiv="refresh"');
              if (!isSameArticle && !isPreviousRedirect) throw new Error("رابط المقال موجود بالفعل في القسم الجديد.");
            }
          }
          await loadGalleryExclusions();
          excludedPublicationImages.delete(`articles/${entry.folder}/${entry.filename}`);
        }
        entry.originalPageName = originalPageName;
        entry.page = pageName;
        try { await draftRequest("put", entry); draftSaved = true; }
        catch (_) { /* Keep the open editor usable when local storage is unavailable. */ }
        const article = { title: entry.title, bodyHtml: entry.bodyHtml, language: entry.language, specialty: entry.specialty, datePublished: entry.datePublished, dateModified: new Date().toISOString(), keywords: entry.keywords, description: entry.description || plainArticleText(entry.bodyHtml).slice(0, 155), linkedinUrl: entry.linkedinUrl, page: pageName, attachments: [...entry.attachments, ...entry.pendingAttachments.map(({ filename, label }) => ({ filename, label }))], ...(moving ? { movedFrom: { folder: entry.originalFolder, filename: entry.filename } } : primaryCatalog.entries[entry.filename]?.movedFrom ? { movedFrom: primaryCatalog.entries[entry.filename].movedFrom } : {}) };
        const previousOrder = primaryCatalog.entries[entry.filename]?.displayOrder;
        const savedOrders = Object.values(primaryCatalog.entries).map((item) => item.displayOrder).filter(Number.isFinite);
        if (Number.isFinite(previousOrder)) article.displayOrder = previousOrder;
        else if (savedOrders.length) article.displayOrder = Math.min(...savedOrders) - 1;
        let sourceCover = entry.coverFile;
        const coverPath = `articles/${entry.folder}/${entry.filename}`;
        const pendingMedia = new Set(entry.inlineImages.map((asset) => `media/${asset.filename}`));
        const referencedMedia = [...new Set([...new DOMParser().parseFromString(entry.bodyHtml, "text/html").body.querySelectorAll("img[src]")].map((image) => image.getAttribute("src")))].filter((path) => isArticleMediaPath(path) && !pendingMedia.has(path));
        for (const repository of repositories) {
          statusLine.textContent = `جارٍ النشر في ${repository.name}…`;
          if (moving) await copyArticleAsset(repository, `articles/${entry.originalFolder}/${entry.filename}`, coverPath);
          else if (sourceCover) await writeBinaryFile(repository, coverPath, sourceCover);
          else if (!(await readFile(repository, coverPath))) {
            const response = await fetch(entry.imageUrl);
            if (!response.ok) throw new Error("تعذر تحميل الصورة الرئيسية");
            sourceCover = await response.blob();
            await writeBinaryFile(repository, coverPath, sourceCover);
          }
          if (moving) {
            for (const attachment of entry.attachments) {
              if (!/^[^/\\]+$/.test(attachment.filename)) throw new Error("Invalid attachment filename");
              await copyArticleAsset(repository, `articles/${entry.originalFolder}/attachments/${attachment.filename}`, `articles/${entry.folder}/attachments/${attachment.filename}`);
            }
            for (const media of referencedMedia) await copyArticleAsset(repository, `articles/${entry.originalFolder}/${media}`, `articles/${entry.folder}/${media}`);
          }
          for (const attachment of entry.pendingAttachments) await writeBinaryFile(repository, `articles/${entry.folder}/attachments/${attachment.filename}`, attachment.file);
          for (const asset of entry.inlineImages) await writeBinaryFile(repository, `articles/${entry.folder}/media/${asset.filename}`, asset.file);
          const catalog = await loadCatalog(repository, entry.folder);
          const registeredGallery = await registerCover(repository, entry.folder, entry.filename, moving ? entry.originalFolder : null);
          await writeFile(repository, `articles/${entry.folder}/${pageName}`, renderArticle(repository, entry.folder, entry.filename, article), `Publish article: ${entry.title}`);
          const { bodyHtml, ...metadata } = article;
          catalog.entries[entry.filename] = metadata;
          await writeFile(repository, catalog.path, JSON.stringify(catalog.entries, null, 2) + "\n", `Register article: ${entry.title}`, catalog.file);
          if (moving) {
            const previousCatalog = await loadCatalog(repository, entry.originalFolder);
            const previous = previousCatalog.entries[entry.filename];
            const previousPage = previous ? articlePageName(entry.filename, previous) : originalPageName;
            if (previousPage) await redirectMovedArticle(repository, entry.originalFolder, previousPage, entry.folder, pageName, article);
            if (previous) {
              delete previousCatalog.entries[entry.filename];
              await writeFile(repository, previousCatalog.path, JSON.stringify(previousCatalog.entries, null, 2) + "\n", `Move article to ${entry.folder}`, previousCatalog.file);
            }
          }
          await refreshLibrary(repository, true, { folder: entry.folder, source: registeredGallery, catalog });
        }
        if (moving) {
          excludedPublicationImages.add(`articles/${entry.originalFolder}/${entry.filename}`);
          await persistGalleryExclusions();
          originalFolder = entry.folder;
          originalPageName = pageName;
        }
        if (draftSaved) { try { await draftRequest("delete", draftId); } catch (_) { /* Publication has already succeeded. */ } }
        previousAttachments = article.attachments; pendingAttachments = []; attachmentList();
        statusLine.textContent = moving ? "تم نقل المقال بنجاح إلى القسم الجديد في موقع المقالات، مع الحفاظ على الرابط السابق." : "تم نشر المقال بنجاح في موقع المقالات وتحديث SEO وSitemap.";
        setStatus(`تم نشر المقال: ${entry.title}`);
      } catch (error) { statusLine.textContent = `تعذر إكمال النشر: ${error.message}. ${draftSaved ? "المسودة محفوظة، أعيدي المحاولة." : "اتركي المحرر مفتوحًا وأعيدي المحاولة."}`; }
      finally { setBusy(false); }
    });
  };
  writeButton.addEventListener("click", () => openArticleEditor());
  draftsButton.addEventListener("click", async () => {
    if (document.querySelector(".article-drafts-dialog")) return;
    try {
      const drafts = await draftRequest("getAll");
      if (!drafts.length) { setStatus("لا توجد مسودات محفوظة في هذا المتصفح."); return; }
      const dialog = document.createElement("dialog");
      dialog.className = "article-drafts-dialog";
      dialog.style.cssText = "width:min(600px,92vw);padding:24px;background:#0b1528;color:white;border:1px solid #475569;border-radius:16px";
      dialog.innerHTML = '<h2>المسودات المحفوظة</h2><div data-drafts style="display:grid;gap:10px"></div><button class="admin-login-button" data-close style="margin-top:14px">إغلاق</button>';
      for (const draft of drafts.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
        const button = document.createElement("button"); button.className = "admin-login-button";
        button.textContent = `${draft.title || "مسودة بلا عنوان"} · ${categoryNames[draft.folder]}`;
        button.onclick = () => { dialog.close(); openArticleEditor(draft.folder, draft.filename, draft.imageUrl, draft); };
        dialog.querySelector("[data-drafts]").append(button);
      }
      dialog.querySelector("[data-close]").onclick = () => dialog.close();
      dialog.addEventListener("close", () => dialog.remove());
      document.body.appendChild(dialog); dialog.showModal();
    } catch (error) { setStatus(`تعذر قراءة المسودات: ${error.message}`, true); }
  });

  const uploadImage = async (folder, file, button) => {
    try { validateCoverAsset(file); }
    catch (error) { setStatus(error.message, true); return; }

    const filename = safeFilename(file.name);
    const imagePath = `articles/${folder}/${filename}`;
    button.disabled = true;
    setStatus("جارٍ رفع الصورة أو الفيديو إلى GitHub…");

    try {
      const imageBytes = new Uint8Array(await file.arrayBuffer());
      if ((await matchingGalleryImages(folder, imageBytes)).length) {
        setStatus("هذا الملف موجود مسبقًا في القسم. يمكنك إضافة نص المقال إليه من زر إضافة / تعديل المقال.");
        return;
      }
      for (const repository of repositories) {
        const defaultBranch = defaultBranches.get(repository.name) || "main";
        const scriptPath = repository.scriptPath;
      await githubRequest(`/repos/${repository.owner}/${repository.name}/contents/${imagePath}`, {
        method: "PUT",
        body: JSON.stringify({
          message: `Add ${folder} publication visual`,
          content: bytesToBase64(imageBytes),
          branch: defaultBranch,
        }),
      });

      setStatus("تم رفع الملف. جارٍ إضافته إلى المعرض…");
      const scriptFile = await githubRequest(
        `/repos/${repository.owner}/${repository.name}/contents/${scriptPath}?ref=${encodeURIComponent(defaultBranch)}`,
      );
      let updatedSource = addImageToGalleryScript(
        base64ToText(scriptFile.content),
        folder,
        filename,
      );
      updatedSource = prioritizeGallery(updatedSource, folder);

      await githubRequest(`/repos/${repository.owner}/${repository.name}/contents/${scriptPath}`, {
        method: "PUT",
        body: JSON.stringify({
          message: `Publish ${folder} visual in articles gallery`,
          content: textToBase64(updatedSource),
          sha: scriptFile.sha,
          branch: defaultBranch,
        }),
      });
      await refreshLibrary(repository);
      }

      setStatus("تم النشر بنجاح. قد يحتاج GitHub Pages دقيقة أو دقيقتين لإظهار الصورة.");
    } catch (error) {
      setStatus(`تعذر النشر: ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  };

  const hasOtherPageOwner = (entries, filename, page) =>
    Object.entries(entries).some(([key, entry]) =>
      key !== filename && entry && articlePageName(key, entry) === page
    );

  const removePublication = async (folder, filename, card) => {
    const buttons = [...document.querySelectorAll(".admin-login-button,.category-upload-button")].filter((button) => !button.disabled);
    buttons.forEach((button) => { button.disabled = true; });
    try {
      const catalogs = await Promise.all(repositories.map((repository) => loadCatalog(repository, folder)));
      const published = catalogs.map((catalog) => catalog.entries[filename]).find(Boolean);
      const assetName = isVideoFilename(filename) ? "الفيديو" : "الصورة";
      const shared = published && catalogs.some(({ entries }) =>
        hasOtherPageOwner(entries, filename, articlePageName(filename, published))
      );
      const confirmation = shared
        ? `إزالة ${assetName} من المعرض؟ ستبقى صفحة المقال مرتبطة بالنسخة الأخرى.`
        : published
        ? `حذف المقال «${published.title}» من موقع المقالات وإزالة ${assetName} من المعرض؟ سيُحذف رابط القراءة من النشر، ويبقى الملف الأصلي في المستودع.`
        : `حذف ${assetName} من المعرض في موقع المقالات؟ سيبقى الملف الأصلي محفوظًا في المستودع.`;
      if (!window.confirm(confirmation)) return;
      await loadGalleryExclusions();
      excludedPublicationImages.add(`articles/${folder}/${filename}`);
      await persistGalleryExclusions();
      for (let index = 0; index < repositories.length; index++) {
        const repository = repositories[index];
        setStatus(`جارٍ تحديث ${repository.name}…`);
        const catalog = await loadCatalog(repository, folder);
        const article = catalog.entries[filename];
        if (article) {
          if (!published) throw new Error("ارتبطت الصورة بمقال أثناء عملية الحذف. أعيدي المحاولة للتأكيد.");
          const articlePage = articlePageName(filename, article);
          if (!/^[^/\\]+\.html$/i.test(articlePage)) throw new Error("Invalid published article path");
          const keepPage = hasOtherPageOwner(catalog.entries, filename, articlePage);
          if (shared && !keepPage) throw new Error("تغيّر ارتباط المقال. حدّثي الصفحة وأعيدي المحاولة.");
          if (!keepPage) await deletePublishedFile(repository, `articles/${folder}/${articlePage}`);
          delete catalog.entries[filename];
          await writeFile(repository, catalog.path, JSON.stringify(catalog.entries, null, 2) + "\n", `Remove article ${filename}`, catalog.file);
          if (!keepPage) await removeFromMasterSitemap(repository, `${digitalChannelBase}articles/${folder}/${encodePath(articlePage)}`);
        }
        const script = await readFile(repository, repository.scriptPath);
        const source = removeExcludedReferences(base64ToText(script.content));
        await writeFile(repository, repository.scriptPath, source, `Remove publication ${filename}`, script);
        await refreshLibrary(repository, true, { folder, source, catalog });
      }
      card.remove();
      if (staticGallery) {
        const label = document.querySelector(".byline");
        if (label) label.textContent = label.textContent.replace(/\d+ publications and visuals/, `${staticGallery.querySelectorAll(".card").length} publications and visuals`);
      }
      setStatus("تم الحذف من موقع المقالات وحفظ الاستبعاد من المعرض. حدّثي الصفحة بعد النشر.");
    } catch (error) {
      setStatus(`تعذر إكمال الحذف: ${error.message}. أعيدي المحاولة لإكمال التحديث.`, true);
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  };
  const addRemovalButton = (card, folder, filename) => {
    if (card.querySelector(".article-remove-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-upload-button article-remove-button";
    button.textContent = card.querySelector(".read-full-article") ? "حذف المقال" : isVideoFilename(filename) ? "حذف الفيديو" : "حذف الصورة";
    button.style.cssText = "margin:0 12px 12px;background:#391b25;color:#fecaca;border:1px solid #b45359;border-radius:10px;";
    button.addEventListener("click", () => removePublication(folder, filename, card));
    card.appendChild(button);
  };
  const saveArticleOrder = async (folder, gallery) => {
    const orderedFilenames = [...gallery.querySelectorAll(".card[data-article-filename]")]
      .map((card) => card.dataset.articleFilename);
    if (!orderedFilenames.length) return;
    const repository = repositories[0];
    const catalog = await loadCatalog(repository, folder);
    const script = await readFile(repository, repository.scriptPath);
    const source = base64ToText(script.content);
    if (orderedFilenames.some((filename) => !catalog.entries[filename])) {
      throw new Error("تغيّرت قائمة المقالات. حدّثي الصفحة وحاولي مجددًا.");
    }
    orderedFilenames.forEach((filename, displayOrder) => {
      if (catalog.entries[filename]) catalog.entries[filename].displayOrder = displayOrder;
    });
    await writeFile(repository, catalog.path, JSON.stringify(catalog.entries, null, 2) + "\n", `Reorder ${folder} articles`, catalog.file);
    await refreshCategory(repository, folder, source, catalog);
  };
  const addArticleDragHandle = (card, folder, gallery) => {
    if (!card.dataset.articleFilename || card.querySelector(".article-drag-handle")) return;
    const handle = document.createElement("button");
    handle.type = "button";
    handle.className = "category-upload-button article-drag-handle";
    handle.textContent = "⠿ اسحبي لتغيير الترتيب";
    handle.title = "اسحبي البطاقة أو استخدمي سهم الأعلى والأسفل";
    handle.style.cssText = "touch-action:none;cursor:grab;user-select:none";
    const selector = ".card[data-article-filename]";
    const move = async (target, before) => {
      if (gallery.getAttribute("aria-busy") === "true" || !target || target === card) return;
      const next = card.nextSibling;
      const buttons = [...document.querySelectorAll(".admin-login-button,.category-upload-button")].filter((item) => !item.disabled);
      gallery.setAttribute("aria-busy", "true");
      buttons.forEach((item) => { item.disabled = true; });
      if (before) target.before(card);
      else target.after(card);
      try {
        setStatus("جارٍ حفظ ترتيب المقالات…");
        await saveArticleOrder(folder, gallery);
        setStatus("تم حفظ موقع المقال الجديد.");
      } catch (error) {
        gallery.insertBefore(card, next);
        setStatus(`تعذر حفظ ترتيب المقالات: ${error.message}`, true);
      } finally {
        buttons.forEach((item) => { item.disabled = false; });
        gallery.removeAttribute("aria-busy");
      }
      handle.focus({ preventScroll: true });
    };
    handle.addEventListener("keydown", (event) => {
      if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      const cards = [...gallery.querySelectorAll(selector)];
      const before = event.key === "ArrowUp";
      move(cards[cards.indexOf(card) + (before ? -1 : 1)], before);
    });
    let pointerId;
    let target;
    let before;
    const clearTarget = () => {
      if (target) target.style.outline = "";
      target = null;
    };
    handle.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      pointerId = event.pointerId;
      handle.setPointerCapture(pointerId);
    });
    handle.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointerId) return;
      clearTarget();
      const candidate = document.elementFromPoint(event.clientX, event.clientY)?.closest(selector);
      if (!candidate || candidate === card || candidate.parentElement !== gallery) return;
      target = candidate;
      const bounds = target.getBoundingClientRect();
      before = event.clientY < bounds.top + bounds.height / 2;
      target.style.outline = "3px solid #38bdf8";
    });
    const finish = (event) => {
      if (event.pointerId !== pointerId) return;
      pointerId = undefined;
      const destination = target;
      clearTarget();
      if (event.type === "pointerup") move(destination, before);
    };
    handle.addEventListener("pointerup", finish);
    handle.addEventListener("lostpointercapture", finish);
    handle.addEventListener("pointercancel", finish);
    card.appendChild(handle);
  };
  const showUploadTools = () => {
    if (staticGallery) {
      const folder = staticGallery.dataset.publicationGallery;
      const tools = document.createElement("div");
      tools.className = "category-admin-tools";
      tools.innerHTML = `<input type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.mp4,.webm" hidden><button class="category-upload-button" type="button">رفع صورة أو فيديو لهذا القسم</button>`;
      const input = tools.querySelector("input");
      const button = tools.querySelector("button");
      button.addEventListener("click", () => input.click());
      input.addEventListener("change", () => { if (input.files[0]) uploadImage(folder, input.files[0], button); input.value = ""; });
      panel.appendChild(tools);
      staticGallery.querySelectorAll(".card").forEach((card) => {
        const image = card.querySelector("img,video");
        if (!image || card.querySelector(".article-edit-button")) return;
        const filename = decodeURIComponent(new URL(image.src).pathname.split("/").pop());
        if (card.querySelector(".read-full-article")) card.dataset.articleFilename = filename;
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "category-upload-button article-edit-button";
        edit.textContent = "إضافة / تعديل المقال";
        edit.addEventListener("click", () => openArticleEditor(folder, filename, image.src));
        card.appendChild(edit);
        addRemovalButton(card, folder, filename);
        addArticleDragHandle(card, folder, staticGallery);
      });
      return;
    }
    if (document.querySelector(".publication-library")) return;
    document.querySelectorAll("[data-gallery]").forEach((gallery) => {
      const folder = gallery.dataset.gallery;
      const titleRow = gallery.closest(".category-section")?.querySelector(".category-title-row");
      if (!titleRow || titleRow.querySelector(".category-admin-tools")) return;

      const tools = document.createElement("div");
      tools.className = "category-admin-tools";
      tools.innerHTML = `
        <input type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.mp4,.webm" hidden>
        <button class="category-upload-button" type="button">
          <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
          رفع صورة أو فيديو
        </button>
      `;

      const fileInput = tools.querySelector("input");
      const uploadButton = tools.querySelector("button");
      uploadButton.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const [file] = fileInput.files;
        if (file) uploadImage(folder, file, uploadButton);
        fileInput.value = "";
      });
      titleRow.appendChild(tools);
      gallery.querySelectorAll(".article-card").forEach((card) => {
        const image = card.querySelector("img,video");
        if (!image || card.parentElement.classList.contains("admin-article-card")) return;
        const filename = decodeURIComponent(new URL(image.src).pathname.split("/").pop());
        const wrapper = document.createElement("div");
        wrapper.className = "admin-article-card";
        wrapper.style.cssText = "min-width:0;display:grid;gap:8px;align-content:start";
        card.before(wrapper);
        wrapper.appendChild(card);
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "category-upload-button";
        editButton.textContent = "إضافة / تعديل المقال";
        editButton.addEventListener("click", () => openArticleEditor(folder, filename, image.src));
        wrapper.appendChild(editButton);
        addRemovalButton(wrapper, folder, filename);
      });
    });
  };

  const authenticate = async () => {
    token = tokenInput.value.trim();
    if (!token) {
      setStatus("أدخلي رمز GitHub أولًا.", true);
      return;
    }

    loginButton.disabled = true;
    setStatus("جارٍ التحقق من الحساب…");

    try {
      const [user, ...repositoryDetails] = await Promise.all([
        githubRequest("/user"),
        ...repositories.map((repository) =>
          githubRequest(`/repos/${repository.owner}/${repository.name}`),
        ),
      ]);

      if (user.login.toLowerCase() !== allowedAdmin.toLowerCase()) {
        throw new Error("هذا الحساب غير مصرح له بإدارة المقالات");
      }

      repositoryDetails.forEach((repo, index) => {
        defaultBranches.set(repositories[index].name, repo.default_branch || "main");
      });
      await loadGalleryExclusions();
      sessionStorage.setItem(tokenStorageKey, token);
      panel.querySelector(".admin-login-row").hidden = true;
      setStatus(`تم تسجيل الدخول باسم ${user.login}. يمكنك نشر مقال جديد أو فتح أحد الأقسام لإضافة نص إلى صورة موجودة.`);
      showUploadTools();
      document.querySelectorAll(".publication-library .publication-category-link, .article-section-navigation a").forEach((link) => {
        const url = new URL(link.href, location.href);
        if (url.origin === location.origin) { url.searchParams.set("admin", "1"); link.href = url.href; }
      });
      libraryButton.hidden = false;
      recoveryButton.hidden = false;
      writeButton.hidden = false;
      draftsButton.hidden = false;
      authorButton.hidden = false;
      shortenButton.hidden = false;
      logoutButton.hidden = false;
    } catch (error) {
      sessionStorage.removeItem(tokenStorageKey);
      setStatus(`تعذر تسجيل الدخول: ${error.message}`, true);
    } finally {
      loginButton.disabled = false;
    }
  };

  loginButton.addEventListener("click", authenticate);
  tokenInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") authenticate();
  });

  if (token) authenticate();
})();
