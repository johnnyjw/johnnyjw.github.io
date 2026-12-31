const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;

const posts = [];
const form = document.querySelector("#post-form");
const formStatus = document.querySelector("#form-status");
const status = document.querySelector("#editor-status");
const postList = document.querySelector("#editor-post-list");
const postCount = document.querySelector("#post-count");
const addPostButton = document.querySelector("#add-post-button");
const importButton = document.querySelector("#import-posts-button");
const importFile = document.querySelector("#import-posts-file");
const exportButton = document.querySelector("#export-posts-button");
const dateInput = document.querySelector("#post-date");

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function isValidPost(post) {
  const parsedDate = typeof post?.date === "string" ? new Date(`${post.date}T00:00:00Z`) : null;
  return post
    && typeof post.headline === "string"
    && post.headline.trim().length > 0
    && post.headline.length <= 120
    && typeof post.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(post.date)
    && Number.isFinite(parsedDate.getTime())
    && parsedDate.toISOString().slice(0, 10) === post.date
    && typeof post.body === "string"
    && post.body.trim().length > 0
    && post.body.length <= 12000
    && typeof post.image === "string"
    && post.image.startsWith("data:image/")
    && (post.imageDescription === undefined
      || (typeof post.imageDescription === "string" && post.imageDescription.length <= 200));
}

function renderPosts() {
  postList.replaceChildren();
  postCount.textContent = `(${posts.length})`;

  if (posts.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "editor-empty";
    emptyMessage.textContent = "No posts in this working file yet. Add a post or import an existing blog-posts.json.";
    postList.append(emptyMessage);
    return;
  }

  posts
    .map((post, index) => ({ post, index }))
    .sort((first, second) => second.post.date.localeCompare(first.post.date))
    .forEach(({ post, index }) => {
      const article = document.createElement("article");
      article.className = "editor-post";
      const image = document.createElement("img");
      image.src = post.image;
      image.alt = "";
      const content = document.createElement("div");
      content.className = "editor-post-content";
      const date = document.createElement("time");
      date.dateTime = post.date;
      date.textContent = formatDate(post.date);
      const headline = document.createElement("h3");
      headline.textContent = post.headline;
      const removeButton = document.createElement("button");
      removeButton.className = "remove-post-button";
      removeButton.type = "button";
      removeButton.dataset.postIndex = String(index);
      removeButton.setAttribute("aria-label", `Remove ${post.headline}`);
      removeButton.textContent = "Remove";
      content.append(date, headline);
      article.append(image, content, removeButton);
      postList.append(article);
    });
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected image could not be read."));
        return;
      }
      resolve(reader.result);
    });
    reader.addEventListener("error", () => {
      reject(reader.error || new Error("The selected image could not be read."));
    });
    reader.readAsDataURL(file);
  });
}

function validateImportedPosts(data) {
  if (!data || !Array.isArray(data.posts) || !data.posts.every(isValidPost)) {
    throw new TypeError("The selected file must contain a valid posts list with headline, date, image, and article text for each post.");
  }
  return data.posts.map(({ headline, date, body, image, imageDescription }) => ({
    headline,
    date,
    body,
    image,
    imageDescription: imageDescription || "",
  }));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";

  const formData = new FormData(form);
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) {
    formStatus.textContent = "Choose a main picture before adding the post.";
    return;
  }
  if (!image.type.startsWith("image/")) {
    formStatus.textContent = "Please choose an image file.";
    return;
  }
  if (image.size > MAX_IMAGE_SIZE) {
    formStatus.textContent = "The image must be 1.5 MB or smaller.";
    return;
  }

  const post = {
    headline: String(formData.get("headline")).trim(),
    date: String(formData.get("date")),
    body: String(formData.get("body")).trim(),
    imageDescription: String(formData.get("imageDescription")).trim(),
  };
  if (!post.headline || !post.body || !post.date) {
    formStatus.textContent = "Add a headline, date, and post text before continuing.";
    return;
  }

  addPostButton.disabled = true;
  try {
    post.image = await readImage(image);
    posts.push(post);
    renderPosts();
    form.reset();
    setTodayAsDefault();
    setStatus("Post added to the working file. Download the JSON file to save it.");
  } catch (error) {
    console.error("Could not add blog post.", error);
    formStatus.textContent = "Could not read the selected image. Please choose it again.";
  } finally {
    addPostButton.disabled = false;
  }
});

function setTodayAsDefault() {
  const today = new Date();
  dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

importButton.addEventListener("click", () => importFile.click());
importFile.addEventListener("change", async () => {
  const [file] = importFile.files;
  importFile.value = "";
  if (!file) {
    return;
  }

  try {
    const importedPosts = validateImportedPosts(JSON.parse(await file.text()));
    posts.splice(0, posts.length, ...importedPosts);
    renderPosts();
    setStatus(`Imported ${posts.length} post${posts.length === 1 ? "" : "s"}.`);
  } catch (error) {
    console.error("Could not import blog posts.", error);
    setStatus(error instanceof SyntaxError ? "That file is not valid JSON." : error.message, true);
  }
});

postList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-post-index]");
  if (!removeButton) {
    return;
  }

  posts.splice(Number(removeButton.dataset.postIndex), 1);
  renderPosts();
  setStatus("Post removed from the working file. Download the JSON file to save the change.");
});

exportButton.addEventListener("click", () => {
  const data = JSON.stringify({ posts }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = "blog-posts.json";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  setStatus(`Downloaded blog-posts.json with ${posts.length} post${posts.length === 1 ? "" : "s"}. Replace the website's data file to publish.`);
});

setTodayAsDefault();
renderPosts();
