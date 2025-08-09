require('dotenv').config();
const jwt = require('jsonwebtoken');

module.exports = function verifyToken(req, res, next) 
{
    const token = req.headers['authorization'] && req.headers['authorization'].split(' ')[1];

    if (!token) {
        return res.status(401).send("Please login to continue");
    }

    jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
        if (err) {
                        console.log("Error is here");
            return res.status(401).send({ error : "Access denied" });
        }

        if (!decoded.isAdmin) {
            console.log("No Error is here");
            return res.status(403).send({ error : "Access denied" });

        }
        next();
    });
};