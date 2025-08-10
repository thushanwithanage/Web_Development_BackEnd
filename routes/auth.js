const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const dotenv = require("dotenv");

const User = require("../models/user");

const router = express.Router();
router.use(cors());
router.use(express.json());

const signinValidator = require("../middlewares/auth/signinvalidator");
const signupValidator = require("../middlewares/auth/signupvalidator");

router.post("/", signinValidator, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(400).send({ error : "User account not found" });
    }

    if(user.accountLocked) {
      return res.status(403).send({ error : "Account is locked due to multiple failed login attempts. Please contact admin." });
    }

    const hash = await bcrypt.compare(req.body.password, user.password);

    if (!hash) {
      return res.status(400).send({ error : "Invalid credentials"});
    }

    const token = jwt.sign(
      {
        id: user._id,
        uname: user.uname,
        email: user.email,
        isAdmin: user.isAdmin
      },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    return res.status(200).send({ token: token });
  } 
  catch (e) {
    console.log("Error : " + e.message);
    return res.status(500).send({ error : e.message });
  }
});

router.post("/signup", signupValidator, async (req, res) => {
  try {

    let user = await User.findOne({ email: req.body.email });

    if (user) 
    {
      return res.status(400).send({ error : "User account already exists. Please Signin to continue" });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(req.body.password, salt);

    user = new User({
      uname: req.body.uname,
      email: req.body.email,
      password: hash,
    });

    user = await user.save();

    if (user._id == null) {
      return res.status(400).send({ error : "Data insertion failed" });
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
    console.log("Error : " + e.message);
    return res.status(500).send({ error : e.message });
  }
});

router.put("/failedlogin", async (req, res) => {
    let user = await User.findOne({ email: req.body.email });

    if (!user) 
    {
      return res.status(400).send({ error : "User account not found" });
    }

    if(user.failedLoginAttempts <= 2)
    {
      user.failedLoginAttempts += 1;
    }
    
    if(user.failedLoginAttempts == 3)
    {
      user.accountLocked = true
    }

    const updatedUser = await User.findByIdAndUpdate(
                user.id,
                {
                    $set: 
                    {
                        failedLoginAttempts: user.failedLoginAttempts,
                        accountLocked: user.accountLocked
                    }
                }
                );
    
            if (!updatedUser) 
            {
                return res.status(404).send("User not found");
            }
    
            return res.status(204).send({failedLoginAttempts: user.failedLoginAttempts});
});

module.exports = router;