require("dotenv").config();
const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    if (req?.headers?.authorization?.split(' ')?.[1]) {
        const token = req.headers.authorization.split(' ')[1];

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = {
                email: decoded.email,
                name: decoded.name,
                createdBy: "hoidanit"
            }
            console.log(">>> check decoded data: ", decoded);
            next();
        } catch (error) {
            return res.status(401).json({
                EC: 1,
                EM: "Token expired or invalid"
            });
        }
    } else {
        return res.status(401).json({
            EC: 1,
            EM: "Access token is required"
        });
    }
}

module.exports = auth;

