const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    uname: {
        type: String
    },
    email: {
        type: String,
        unique: true
    },
    password: {
        type: String
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    failedLoginAttempts: {
        type: Number,
        default: 0
    },
    accountLocked: {
        type: Boolean,
        default: false
    }
});

const User = mongoose.model("user", userSchema);
module.exports = User;