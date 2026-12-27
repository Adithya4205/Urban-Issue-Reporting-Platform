// routes/reports.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { body, validationResult } = require("express-validator");
const Report = require("../models/Report");
const auth = require("../middleware/auth");
const { sendStatusEmail } = require("../utils/email");

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) =>
    cb(null, require("node:crypto").randomUUID() + ({ "image/jpeg":".jpg", "image/png":".png", "image/webp":".webp" })[file.mimetype]),
});
const upload = multer({ storage, fileFilter: (_req,file,cb)=>{const ok=["image/png","image/jpeg","image/webp"].includes(file.mimetype);cb(ok?null:new Error("Unsupported image"),ok)}, limits: { fileSize: 5 * 1024 * 1024 } });

// Create a report
router.post(
  "/",
  upload.array("photos", 5),
  [
    body("title").notEmpty(),
    body("category").notEmpty(),
    body("lat").isFloat({min:-90,max:90}),
    body("lng").isFloat({min:-180,max:180}),
    body("reporterName").notEmpty(),
    body("reporterEmail").isEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { title, description, category, lat, lng, reporterName, reporterEmail } = req.body;
    const files = req.files || [];
    const photoPaths = files.map((f) => `/uploads/${f.filename}`);

    const report = new Report({
      title,
      description,
      category,
      photos: photoPaths,
      location: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
      reporterName,
      reporterEmail,
      status: "open",
    });

    await report.save();

    // Emit socket event
    const io = req.app.get("io");
    io.emit("reportCreated", {id:report.id,category:report.category,status:report.status});

    res.status(201).json(report);
  }
);

// List reports with optional filters
router.get("/", auth("admin"), async (req, res) => {
  const { category, status, q, lat, lng, radius } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (status) filter.status = status;
  if (q) filter.$text = { $search: q };

  if (lat && lng) {
    const meters = radius ? parseInt(radius) : 5000;
    filter.location = {
      $near: {
        $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: meters,
      },
    };
  }

  const reports = await Report.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json(reports);
});

// Add comment to a report
router.post("/:id/comment", [body("text").notEmpty()], async (req, res) => {
  const { id } = req.params;
  const { text, author } = req.body;

  const report = await Report.findById(id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  report.comments.push({ text, author });
  await report.save();

  const io = req.app.get("io");
  io.emit("commentAdded", { id, comment: report.comments[report.comments.length - 1] });

  res.json({id:report.id,comments:report.comments});
});

// Update report status (admin only)
router.put(
  "/:id/status",
  auth("admin"),
  [body("status").isIn(["open", "in_progress", "resolved", "rejected"])],
  async (req, res) => {
    const { id } = req.params;
    if (!validationResult(req).isEmpty()) return res.sendStatus(400);
    const { status } = req.body;

    const report = await Report.findById(id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    report.status = status;
    await report.save();

    // Emit socket event
    const io = req.app.get("io");
    io.emit("statusUpdated", { id, status });

    // Send email immediately to reporter
    if (report.reporterEmail && process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        await sendStatusEmail(report.reporterEmail, report);

      } catch (e) {
        console.error("Email sending error:", e);
      }
    }

    res.json(report);
  }
);


module.exports = router;
