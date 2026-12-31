const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const blogList = document.querySelector("#blog-list");

function openTab(tabId, moveFocus = false) {
  const selectedTab = document.getElementById(tabId);

  if (!selectedTab || !tabs.includes(selectedTab)) {
    return;
  }

  tabs.forEach((tab) => {
    const selected = tab === selectedTab;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  panels.forEach((panel) => {
    panel.hidden = panel.id !== selectedTab.getAttribute("aria-controls");
  });

  if (moveFocus) {
    selectedTab.focus();
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => openTab(tab.id));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextTab = tabs[(index + direction + tabs.length) % tabs.length];
    openTab(nextTab.id, true);
  });
});

document.querySelectorAll("[data-open-tab]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openTab(button.dataset.openTab, true);
  });
});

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

function renderPosts(posts) {
  blogList.replaceChildren();
  if (posts.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    const message = document.createElement("p");
    message.textContent = "There will be a blog here if I get around to making one";
    emptyState.append(message);
    blogList.append(emptyState);
    return;
  }

  [...posts].sort((first, second) => second.date.localeCompare(first.date)).forEach((post) => {
    const article = document.createElement("article");
    article.className = "post-card";
    const image = document.createElement("img");
    image.src = post.image;
    image.alt = post.imageDescription || post.headline;
    const content = document.createElement("div");
    content.className = "post-card-content";
    const date = document.createElement("time");
    date.dateTime = post.date;
    date.textContent = formatDate(post.date);
    const headline = document.createElement("h2");
    headline.textContent = post.headline;
    const body = document.createElement("p");
    body.textContent = post.body;
    content.append(date, headline, body);
    article.append(image, content);
    blogList.append(article);
  });
}

async function loadPosts() {
  try {
    const response = await fetch("blog-posts.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Blog data request failed with status ${response.status}.`);
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.posts) || !data.posts.every(isValidPost)) {
      throw new TypeError("Blog data must contain a valid posts list.");
    }
    renderPosts(data.posts);
  } catch (error) {
    console.error("Could not load blog posts.", error);
    blogList.replaceChildren();
    const errorState = document.createElement("div");
    errorState.className = "empty-state";
    const errorMessage = document.createElement("p");
    errorMessage.textContent = "Blog posts are currently unavailable.";
    errorState.append(errorMessage);
    blogList.append(errorState);
  }
}

loadPosts();
