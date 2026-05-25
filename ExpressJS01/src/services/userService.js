require("dotenv").config();
const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const saltRounds = 10;

const createUserService = async (name, email, password) => {
    try {
        //check user exist
        const user = await User.findOne({ email });
        if (user) {
            console.log(`>>> user exist, chọn 1 email khác: ${email}`);
            return {
                EC: 1,
                EM: "Email already exists"
            };
        }

        //hash user password
        const hashPassword = await bcrypt.hash(password, saltRounds)
        //save user to database
        let result = await User.create({
            name: name,
            email: email,
            password: hashPassword,
            role: "User"
        })
        return {
            EC: 0,
            EM: "User created successfully",
            data: result
        };

    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error creating user"
        };
    }
}

const loginService = async (email1, password) => {
    try {
        //fetch user by email
        const user = await User.findOne({ email: email1 });
        if (user) {
            //compare password
            const isMatchPassword = await bcrypt.compare(password, user.password);
            if (!isMatchPassword) {
                return {
                    EC: 2,
                    EM: "Invalid email or password"
                }
            } else {
                //create an access token
                const payload = {
                    email: user.email,
                    name: user.name
                }

                const access_token = jwt.sign(
                    payload,
                    process.env.JWT_SECRET,
                    {
                        expiresIn: process.env.JWT_EXPIRE
                    }
                )
                return {
                    EC: 0,
                    EM: "Login successful",
                    access_token,
                    user: {
                        email: user.email,
                        name: user.name
                    }
                };
            }
        } else {
            return {
                EC: 1,
                EM: "Invalid email or password"
            }
        }
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error logging in"
        };
    }
}

const getUserService = async () => {
    try {
        let result = await User.find({}).select("-password");
        return {
            EC: 0,
            data: result
        };

    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching users"
        };
    }
}

const getCurrentUserService = async (email) => {
    try {
        const user = await User.findOne({ email }).select("-password");
        if (!user) {
            return {
                EC: 1,
                EM: "User not found"
            };
        }
        return {
            EC: 0,
            data: user
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching current user"
        };
    }
}

const resetPasswordService = async (email, newPassword) => {
    try {
        const user = await User.findOne({ email });

        if (!user) {
            return {
                EC: 1,
                EM: "User not found"
            };
        }

        // Hash new password
        const hashPassword = await bcrypt.hash(newPassword, saltRounds);

        // Update user password
        await User.updateOne(
            { email },
            { password: hashPassword }
        );

        return {
            EC: 0,
            EM: "Password reset successfully"
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error resetting password"
        };
    }
}

module.exports = {
    createUserService, loginService, getUserService, getCurrentUserService, resetPasswordService
}