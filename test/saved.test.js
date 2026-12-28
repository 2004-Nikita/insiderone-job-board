
import {
  before,
  after,
  beforeEach,
  test
} from "node:test";

import assert from "node:assert/strict";
import { readFile, writeFile, unlink, mkdir } from "node:fs/promises";
import { once } from "node:events";
import { createApp } from "../server.js";

const savedFile = new URL(
  "../data/saved-jobs.json",
  import.meta.url
);

let server;
let baseUrl;
let originalData;
let fileExisted = true;

// Start a temporary server for API tests.
before(async () => {
  try {
    originalData = await readFile(savedFile, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      fileExisted = false;
    } else {
      throw error;
    }
  }

  server = createApp();
  server.listen(0, "127.0.0.1");

  await once(server, "listening");

  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;
});

// Restore the saved-jobs file after testing.
after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  if (fileExisted) {
    await writeFile(savedFile, originalData);
  } else {
    await unlink(savedFile).catch(() => {});
  }
});

// Start every test with an empty saved-jobs list.
beforeEach(async () => {
  await mkdir(new URL("../data/", import.meta.url), {
    recursive: true
  });

  await writeFile(savedFile, "[]");
});

// Test 1: GET saved jobs.
test("GET /api/saved returns an empty list initially", async () => {
  const response = await fetch(`${baseUrl}/api/saved`);
  const jobs = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(jobs, []);
});

// Test 2: POST saves a valid job.
test("POST /api/saved saves a valid job", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId: "j1" })
  });

  const job = await response.json();

  assert.equal(response.status, 200);
  assert.equal(job.id, "j1");
});

// Test 3: Duplicate jobs are not saved twice.
test("POST /api/saved does not save duplicate jobs", async () => {
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId: "j1" })
  };

  await fetch(`${baseUrl}/api/saved`, options);
  await fetch(`${baseUrl}/api/saved`, options);

  const response = await fetch(`${baseUrl}/api/saved`);
  const jobs = await response.json();

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].id, "j1");
});

// Test 4: Unknown job IDs return a 404 error.
test("POST /api/saved returns 404 for an unknown job", async () => {
  const response = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId: "unknown-job" })
  });

  const result = await response.json();

  assert.equal(response.status, 404);
  assert.equal(result.error, "Job not found");
});

// Test 5: DELETE removes a saved job.
test("DELETE /api/saved/:jobId removes a saved job", async () => {
  await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ jobId: "j1" })
  });

  const deleteResponse = await fetch(
    `${baseUrl}/api/saved/j1`,
    { method: "DELETE" }
  );

  assert.equal(deleteResponse.status, 200);

  const response = await fetch(`${baseUrl}/api/saved`);
  const jobs = await response.json();

  assert.deepEqual(jobs, []);
});
