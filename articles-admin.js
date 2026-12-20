// ======================================================================
// ARTICLES ADMIN MODE | GITHUB PAGES
// Open articles.html?admin=1. Nothing is shown to regular visitors.
// ======================================================================

(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("admin") !== "1") return;

  const repositories = [
    {
      owner: "mabualsaud",
      name: "my-official-website",
      scriptPath: "js/articles.js",
    },
    {
      owner: "mabualsaud",
      name: "Mai-Abu-Al-Saud-Professional-Digital-Channel-",
      scriptPath: "articles.js",
    },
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

  let token = sessionStorage.getItem(tokenStorageKey) || "";
  const defaultBranches = new Map();

  const panel = document.createElement("section");
  panel.className = "articles-admin-panel";
  panel.setAttribute("aria-labelledby", "articles-admin-title");
  panel.innerHTML = `
    <h2 id="articles-admin-title">إدارة صور المقالات</h2>
    <p>أدخلي رمز GitHub الخاص بك. سيبقى الرمز في هذه الجلسة فقط ولن يظهر لزوار الموقع.</p>
    <div class="admin-login-row">
      <input class="admin-token-input" type="password" autocomplete="off"
        placeholder="GitHub fine-grained token" aria-label="GitHub access token">
      <button class="admin-login-button" type="button">دخول الإدارة</button>
    </div>
    <button class="admin-login-button admin-sync-button" type="button" hidden>مزامنة الصور السابقة بين الموقعين</button>
    <div class="admin-status" role="status" aria-live="polite"></div>
  `;

  const firstCategory = document.querySelector(".category-section");
  firstCategory?.parentNode.insertBefore(panel, firstCategory);

  const tokenInput = panel.querySelector(".admin-token-input");
  const loginButton = panel.querySelector(".admin-login-button");
  const syncButton = panel.querySelector(".admin-sync-button");
  const status = panel.querySelector(".admin-status");
  tokenInput.value = token;

  const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };

  const githubRequest = async (path, options = {}) => {
    const response = await fetch(`${apiRoot}${path}`, {
      ...options,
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

  const synchronizeImages = async () => {
    const buttons = [syncButton, ...document.querySelectorAll(".category-upload-button")];
    buttons.forEach((button) => { button.disabled = true; });
    setStatus("جارٍ فحص الصور السابقة في الموقعين…");
    try {
      const sites = await Promise.all(repositories.map(async (repository) => {
        const root = `/repos/${repository.owner}/${repository.name}`;
        const branch = defaultBranches.get(repository.name);
        const ref = encodeURIComponent(branch);
        const [tree, script] = await Promise.all([
          githubRequest(`${root}/git/trees/${ref}?recursive=1`),
          githubRequest(`${root}/contents/${repository.scriptPath}?ref=${ref}`),
        ]);
        if (tree.truncated) throw new Error("Could not read the complete repository tree");
        return { repository, root, branch, script, source: base64ToText(script.content), files: new Map(tree.tree.map((file) => [file.path, file])) };
      }));
      const uploads = new Map();
      for (const site of sites) {
        for (const [path, file] of site.files) {
          const match = path.match(/^articles\/([^/]+)\/(\d{13}-[^/]+\.(?:png|jpe?g|webp|gif|avif))$/i);
          if (match && galleryKeys[match[1]] && file.type === "blob") {
            uploads.set(path, { site, file, folder: match[1], filename: match[2] });
          }
        }
      }
      for (const [path, upload] of uploads) {
        setStatus(`جارٍ مزامنة ${upload.filename}…`);
        for (const site of sites) {
          if (!site.files.has(path)) {
            const blob = await githubRequest(`${upload.site.root}/git/blobs/${upload.file.sha}`);
            await githubRequest(`${site.root}/contents/${path.split("/").map(encodeURIComponent).join("/")}`, {
              method: "PUT",
              body: JSON.stringify({ message: `Sync publication ${upload.filename}`, content: blob.content.replace(/\s/g, ""), branch: site.branch }),
            });
          }
          if (!site.source.includes(JSON.stringify(upload.filename))) {
            site.source = addImageToGalleryScript(site.source, upload.folder, upload.filename);
          }
        }
      }
      for (const site of sites) {
        if (site.source === base64ToText(site.script.content)) continue;
        await githubRequest(`${site.root}/contents/${site.repository.scriptPath}`, {
          method: "PUT",
          body: JSON.stringify({ message: "Synchronize publication gallery", content: textToBase64(site.source), sha: site.script.sha, branch: site.branch }),
        });
      }
      setStatus(`تمت مزامنة ${uploads.size} صورة مرفوعة سابقًا. انتظري نشر تحديث GitHub Pages.`);
    } catch (error) {
      setStatus(`تعذرت المزامنة: ${error.message}. يمكنك إعادة المحاولة.`, true);
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  };

  syncButton.addEventListener("click", synchronizeImages);

  const uploadImage = async (folder, file, button) => {
    if (!file.type.startsWith("image/")) {
      setStatus("اختاري ملف صورة صالحًا.", true);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus("حجم الصورة يجب ألا يتجاوز 10 MB.", true);
      return;
    }

    const filename = safeFilename(file.name);
    const imagePath = `articles/${folder}/${filename}`;
    button.disabled = true;
    setStatus("جارٍ رفع الصورة إلى GitHub…");

    try {
      const imageBytes = new Uint8Array(await file.arrayBuffer());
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

      setStatus("تم رفع الصورة. جارٍ إضافتها إلى المعرض…");
      const scriptFile = await githubRequest(
        `/repos/${repository.owner}/${repository.name}/contents/${scriptPath}?ref=${encodeURIComponent(defaultBranch)}`,
      );
      const updatedSource = addImageToGalleryScript(
        base64ToText(scriptFile.content),
        folder,
        filename,
      );

      await githubRequest(`/repos/${repository.owner}/${repository.name}/contents/${scriptPath}`, {
        method: "PUT",
        body: JSON.stringify({
          message: `Publish ${folder} visual in articles gallery`,
          content: textToBase64(updatedSource),
          sha: scriptFile.sha,
          branch: defaultBranch,
        }),
      });
      }

      setStatus("تم النشر بنجاح. قد يحتاج GitHub Pages دقيقة أو دقيقتين لإظهار الصورة.");
    } catch (error) {
      setStatus(`تعذر النشر: ${error.message}`, true);
    } finally {
      button.disabled = false;
    }
  };

  const showUploadTools = () => {
    document.querySelectorAll("[data-gallery]").forEach((gallery) => {
      const folder = gallery.dataset.gallery;
      const titleRow = gallery.closest(".category-section")?.querySelector(".category-title-row");
      if (!titleRow || titleRow.querySelector(".category-admin-tools")) return;

      const tools = document.createElement("div");
      tools.className = "category-admin-tools";
      tools.innerHTML = `
        <input type="file" accept="image/*" hidden>
        <button class="category-upload-button" type="button">
          <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
          رفع صورة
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
      sessionStorage.setItem(tokenStorageKey, token);
      panel.querySelector(".admin-login-row").hidden = true;
      setStatus(`تم تسجيل الدخول باسم ${user.login}. يمكنك الآن رفع الصور داخل الأقسام.`);
      showUploadTools();
      syncButton.hidden = false;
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
