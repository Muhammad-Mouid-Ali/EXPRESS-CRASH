const output = document.querySelector("#output");
const form = document.querySelector("#add-post-form");
const postMessage = document.querySelector("#post-message");
const activityList = document.querySelector("#activity");
const refreshActivityBtn = document.querySelector("#refresh-activity-btn");

// MongoDB ids are long (24 characters), so show only the last 6 in the UI
const shortId = (id) => String(id).slice(-6);

// Same-origin requests, since Express serves this page too
const API = "/api";

// Small helper: call the API and throw the server's message on errors
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.msg || "Request failed");
  return data;
}

function showMessage(text, isError = false) {
  postMessage.textContent = text;
  postMessage.className = isError ? "message error" : "message";
}

// ---------- Posts (MongoDB) ----------

function renderPost(post) {
  const li = document.createElement("li");
  li.className = "post";

  const id = document.createElement("span");
  id.className = "id";
  id.textContent = `#${shortId(post.id)}`;
  id.title = post.id; // full id on hover

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = post.title;

  const editBtn = document.createElement("button");
  editBtn.className = "secondary small";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => editPost(post));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "danger small";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deletePost(post.id));

  li.append(id, title, editBtn, deleteBtn);
  return li;
}

async function showPosts() {
  try {
    const posts = await request(`${API}/posts`);
    output.innerHTML = "";
    if (posts.length === 0) showMessage("No posts yet. Add one above.");
    posts.forEach((post) => output.appendChild(renderPost(post)));
  } catch (error) {
    showMessage(`Error fetching posts: ${error.message}`, true);
  }
}

async function addPost(e) {
  e.preventDefault();
  const title = new FormData(form).get("title");

  try {
    await request(`${API}/posts`, {
      method: "POST",
      body: JSON.stringify({ title }),
    });
    form.reset();
    showMessage("Post added.");
    refresh();
  } catch (error) {
    showMessage(`Error adding post: ${error.message}`, true);
  }
}

async function editPost(post) {
  const title = prompt("New title:", post.title);
  if (title === null || title.trim() === post.title) return;

  try {
    await request(`${API}/posts/${post.id}`, {
      method: "PUT",
      body: JSON.stringify({ title }),
    });
    showMessage(`Post #${shortId(post.id)} updated.`);
    refresh();
  } catch (error) {
    showMessage(`Error updating post: ${error.message}`, true);
  }
}

async function deletePost(id) {
  if (!confirm(`Delete post #${shortId(id)}?`)) return;

  try {
    await request(`${API}/posts/${id}`, { method: "DELETE" });
    showMessage(`Post #${shortId(id)} deleted.`);
    refresh();
  } catch (error) {
    showMessage(`Error deleting post: ${error.message}`, true);
  }
}

// ---------- Activity log (MongoDB) ----------

function describe(entry) {
  if (entry.action === "create") return `Created #${shortId(entry.postId)}: "${entry.after.title}"`;
  if (entry.action === "delete") return `Deleted #${shortId(entry.postId)}: "${entry.before.title}"`;
  return `Renamed #${shortId(entry.postId)}: "${entry.before.title}" → "${entry.after.title}"`;
}

async function showActivity() {
  try {
    const entries = await request(`${API}/activity?limit=15`);
    activityList.innerHTML = "";

    if (entries.length === 0) {
      activityList.innerHTML = '<li class="message">No activity yet.</li>';
      return;
    }

    entries.forEach((entry) => {
      const li = document.createElement("li");

      const badge = document.createElement("span");
      badge.className = `badge ${entry.action}`;
      badge.textContent = entry.action;

      const text = document.createTextNode(describe(entry));

      const time = document.createElement("time");
      time.textContent = new Date(entry.createdAt).toLocaleString();

      li.append(badge, text, time);
      activityList.appendChild(li);
    });
  } catch (error) {
    activityList.innerHTML = "";
    const li = document.createElement("li");
    li.className = "message error";
    li.textContent = error.message;
    activityList.appendChild(li);
  }
}

function refresh() {
  showPosts();
  showActivity();
}

// Event listeners
form.addEventListener("submit", addPost);
refreshActivityBtn.addEventListener("click", showActivity);

// Load everything when the page opens
refresh();
