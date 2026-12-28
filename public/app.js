
const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");

// Display available jobs.
async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();

  list.innerHTML = "";

  for (const job of jobs) {
    const li = document.createElement("li");

    const details = document.createElement("p");
    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    button.textContent = "Save";
    button.addEventListener("click", () => saveJob(job.id));

    li.append(details, button);
    list.append(li);
  }
}

// Save a job.
async function saveJob(jobId) {
  const res = await fetch("/api/saved", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId })
  });

  if (!res.ok) {
    alert("Could not save this job.");
    return;
  }

  await showSavedJobs();
}

// Display saved jobs.
async function showSavedJobs() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();

  savedList.innerHTML = "";

  if (jobs.length === 0) {
    const message = document.createElement("li");
    message.textContent = "No saved jobs yet.";
    savedList.append(message);
    return;
  }

  for (const job of jobs) {
    const li = document.createElement("li");

    const details = document.createElement("p");
    details.textContent =
      `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    button.textContent = "Remove";
    button.className = "remove-button";
    button.addEventListener("click", () => removeJob(job.id));

    li.append(details, button);
    savedList.append(li);
  }
}

// Remove a saved job.
async function removeJob(jobId) {
  const res = await fetch(`/api/saved/${encodeURIComponent(jobId)}`, {
    method: "DELETE"
  });

  if (!res.ok) {
    alert("Could not remove this job.");
    return;
  }

  await showSavedJobs();
}

// Search jobs.
search.addEventListener("input", () => show(search.value));

// Initial page load.
show();
showSavedJobs();
