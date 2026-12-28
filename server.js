
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { loadJobs, searchJobs } from "./lib/jobs.js";
import {
  getSavedJobs,
  addSavedJob,
  removeSavedJob
} from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

// Send JSON responses.
function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

// Read JSON data sent by the frontend.
async function readJsonBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;
  }

  return JSON.parse(body);
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // 1. Get and search all jobs.
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();

        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // 2. Get all saved jobs.
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await getSavedJobs();
        return sendJson(res, 200, jobs);
      }

      // 3. Save a job.
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;

        try {
          body = await readJsonBody(req);
        } catch {
          return sendJson(res, 400, {
            error: "Invalid JSON body"
          });
        }

        if (
          typeof body?.jobId !== "string" ||
          !body.jobId.trim()
        ) {
          return sendJson(res, 400, {
            error: "A valid jobId is required"
          });
        }

        const job = await addSavedJob(body.jobId);

        return sendJson(res, 200, job);
      }

      // 4. Remove a saved job.
      const deleteMatch = url.pathname.match(
        /^\/api\/saved\/([^/]+)$/
      );

      if (req.method === "DELETE" && deleteMatch) {
        const jobId = decodeURIComponent(deleteMatch[1]);

        const jobs = await removeSavedJob(jobId);

        return sendJson(res, 200, jobs);
      }

      // 5. Serve frontend files: HTML, JavaScript and CSS.
      if (
        req.method === "GET" &&
        ["/", "/app.js", "/style.css"].includes(url.pathname)
      ) {
        const file =
          url.pathname === "/"
            ? "index.html"
            : url.pathname.slice(1);

        let type = "text/javascript";

        if (file.endsWith(".html")) {
          type = "text/html";
        } else if (file.endsWith(".css")) {
          type = "text/css";
        }

        const body = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });

        return res.end(body);
      }

      // 6. Route not found.
      return sendJson(res, 404, {
        error: "Not found"
      });

    } catch (err) {
      // Handle known errors, such as an unknown job ID.
      if (err.status) {
        return sendJson(res, err.status, {
          error: err.message
        });
      }

      console.error(err);

      return sendJson(res, 500, {
        error: "Something went wrong"
      });
    }
  });
}

// Start the server directly using npm start.
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}
