const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/* =========================
   REGISTER
========================= */

exports.register = async (req, res) => {
  try {

    console.log("REGISTER BODY =>", req.body);

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        msg: "All fields are required"
      });
    }

    const userExists = await User.findOne({ email });

    console.log("USER EXISTS =>", userExists);

    if (userExists) {
      return res.status(400).json({
        msg: "User already exists"
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    console.log("USER CREATED =>", user);

    res.status(201).json({
      msg: "User Registered Successfully",
      user
    });

  } catch (err) {

    console.log("REGISTER ERROR =>", err);

    res.status(500).json({
      msg: "Server Error",
      error: err.message
    });
  }
};

/* =========================
   LOGIN
========================= */

exports.login = async (req, res) => {
  try {

    console.log("LOGIN BODY =>", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        msg: "Email and Password required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        msg: "User not found"
      });
    }

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(400).json({
        msg: "Wrong Password"
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.status(200).json({
      msg: "Login Successful",
      token,
      user
    });

  } catch (err) {

    console.log("LOGIN ERROR =>", err);

    res.status(500).json({
      msg: "Server Error",
      error: err.message
    });
  }
};