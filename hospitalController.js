const Hospital = require("../models/Hospital");

exports.addHospital = async (req, res) => {
  try {
    const hospital = await Hospital.create(req.body);
    res.json(hospital);
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find();
    res.json(hospitals);
  } catch (err) {
    res.status(500).json(err);
  }
};