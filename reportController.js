const Report = require("../models/Report");

exports.createReport = async (req, res) => {

  try {

    console.log("CREATE HIT");

    console.log("BODY:", req.body);

    console.log("FILE:", req.file);

    const {
      description,
      severity,
      latitude,
      longitude
    } = req.body;

const imageUrl = req.file
  ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
  : "";
    const report = await Report.create({

      user: null,

      description,
      severity,
      latitude,
      longitude,

      image: imageUrl,
    });

    res.json({
      success: true,
      report,
    });

  } catch (err) {

    console.log("ERROR:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getReports = async (req, res) => {

  try {

    const reports = await Report.find()
      .sort({ createdAt: -1 });

    res.json(reports);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};