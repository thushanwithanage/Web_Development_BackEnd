const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    uname: {
        type: String,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    email: {
        type: String,
        unique: true,
        required: true,
        match: /^[a-z0-9]+@[a-z0-9]+\.[a-z]{2,4}$/
    },
    password: {
        type: String,
        required: true,
        minlength: 7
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