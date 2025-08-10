const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const dotenv = require("dotenv");
const { body, validationResult } = require('express-validator');

const User = require("../models/user");

const logger = require('../utils/logger');


dotenv.config();

const router = express.Router();
router.use(cors());
router.use(express.json());

router.post("/", [
  body('email').isEmail().withMessage('Please enter a valid email address')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      logger.warn(`User account not found : ${req.body.email}`);
      return res.status(400).send({ error: "User account not found" });
    }

    if (user.accountLocked) {
      return res.status(403).send({ error: "Account is locked due to multiple failed login attempts. Please contact admin." });
    }

    const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);
    if (!isPasswordCorrect) {
      logger.warn(`Invalid credentials for user account : ${req.body.email}`);
      return res.status(400).send({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        uname: user.uname,
        email: user.email,
        isAdmin: user.isAdmin,
      },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    return res.status(200).send({ token: token });
  } catch (e) {
    console.log("Error: " + e.message);
    return res.status(500).send({ error: e.message });
  }
});

router.post("/signup", [
  body('uname').isLength({ min: 3 }).withMessage('Username must be at least 3 characters long'),
  body('email').isEmail().withMessage('Please enter a valid email address'),
  body('password').isLength({ min: 7 }).withMessage('Password must be at least 7 characters long')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    let user = await User.findOne({ email: req.body.email });
    if (user) {
      return res.status(400).send({ error: "User account already exists. Please Signin to continue" });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(req.body.password, salt);

    user = new User({
      uname: req.body.uname,
      email: req.body.email,
      password: hash,
    });

    user = await user.save();
    if (!user._id) {
      logger.warn(`Data insettion failed for user account : ${req.body.email}`);
      return res.status(400).send({ error: "Data insertion failed" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        uname: user.uname,
        email: user.email,
        isAdmin: user.isAdmin,
      },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    return res.status(200).send({ token: token });
  } catch (e) {
    console.log("Error: " + e.message);
    return res.status(500).send({ error: e.message });
  }
});

router.put("/failedlogin", async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).send({ error: "Email is required" });
    }

    let user = await User.findOne({ email: req.body.email });
    if (!user) {
      logger.warn(`User account not found : ${req.body.email}`);
      return res.status(400).send({ error: "User account not found" });
    }

    if (user.failedLoginAttempts <= 2) {
      user.failedLoginAttempts += 1;
    }
    
    if (user.failedLoginAttempts === 3) {
      user.accountLocked = true;
    }

    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          failedLoginAttempts: user.failedLoginAttempts,
          accountLocked: user.accountLocked
        }
      }
    );

    if (!updatedUser) {
      logger.warn(`User account not found : ${user.email}`);
      return res.status(404).send("User not found");
    }

    return res.status(204).send({ failedLoginAttempts: user.failedLoginAttempts });
  } catch (e) {
    console.log("Error: " + e.message);
    return res.status(500).send({ error: e.message });
  }
});

module.exports = router;