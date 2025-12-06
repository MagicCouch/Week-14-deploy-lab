const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

// 1) View engine + static
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// 2) Small async wrapper to catch rejections and forward to error handler
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// 3) Example routes
app.get("/", (req, res) => {
  res.render("home", { pageTitle: "Home" });
});

app.get("/demo-error-sync", (req, res, next) => {
  // Synchronous throw
  throw new Error("Boom! A synchronous demo error.");
});

app.get(
  "/demo-error-async",
  asyncHandler(async (req, res) => {
    // Simulate async failure
    await new Promise((_, reject) => setTimeout(() => reject(new Error("Async boom!")), 200));
    res.send("You will never see this — it throws first.");
  })
);

// 4) 404 handler (MUST be after all routes, before 500 handler)
app.use((req, res) => {
  res.status(404).render("404", { pageTitle: "Not Found", url: req.originalUrl });
});

// 5) Centralized 500 error handler (MUST have 4 params)
app.use((err, req, res, next) => {
  const isProd = process.env.NODE_ENV === "production";
  const status = err.status || 500;

  // Example: basic console logging
  console.error(`[ERROR] ${status} ${req.method} ${req.url}`, err.message);

  // Only show stack when NOT in production
  res.status(status).render("500", {
    pageTitle: "Server Error",
    message: err.message || "Something went wrong.",
    stack: isProd ? null : err.stack
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
