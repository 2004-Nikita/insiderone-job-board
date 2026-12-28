
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { loadJobs, findJob } from "./jobs.js";

const savedFile = new URL("../data/saved-jobs.json", import.meta.url);

async function readSavedIds() {
  try {
    const data = await readFile(savedFile, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeSavedIds(ids) {
  await mkdir(new URL("../data/", import.meta.url), { recursive: true });
  await writeFile(savedFile, JSON.stringify(ids, null, 2));
}

export async function getSavedJobs() {
  const ids = await readSavedIds();
  const jobs = await loadJobs();

  return ids.map((id) => findJob(jobs, id)).filter(Boolean);
}

export async function addSavedJob(jobId) {
  const jobs = await loadJobs();
  const job = findJob(jobs, jobId);

  if (!job) {
    const error = new Error("Job not found");
    error.status = 404;
    throw error;
  }

  const ids = await readSavedIds();

  if (!ids.includes(jobId)) {
    ids.push(jobId);
    await writeSavedIds(ids);
  }

  return job;
}

export async function removeSavedJob(jobId) {
  const jobs = await loadJobs();
  const job = findJob(jobs, jobId);

  if (!job) {
    const error = new Error("Job not found");
    error.status = 404;
    throw error;
  }

  const ids = await readSavedIds();
  const updatedIds = ids.filter((id) => id !== jobId);

  if (updatedIds.length !== ids.length) {
    await writeSavedIds(updatedIds);
  }

  return getSavedJobs();
}
