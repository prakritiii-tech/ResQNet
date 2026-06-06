const express = require("express");

const router = express.Router();

const multer = require("multer");

/* =========================
   LOCAL STORAGE
========================= */

const storage = multer.diskStorage({

  destination: function(req, file, cb){

    cb(null, "uploads/");
  },

  filename: function(req, file, cb){

    // CLEAN FILE NAME

    const cleanName =
      file.originalname
        .replace(/\s+/g, "-")
        .replace(/[()]/g, "");

    cb(
      null,
      Date.now() + "-" + cleanName
    );
  }
});

const upload = multer({ storage });

const {
  createReport,
  getReports,
} = require("../controllers/reportController");

/* =========================
   ROUTES
========================= */

router.post(
  "/create",
  upload.single("image"),
  createReport
);

router.get(
  "/all",
  getReports
);

module.exports = router;