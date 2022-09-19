const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
	const authHeader = req.headers["authorization"];
	const token = authHeader && authHeader.split(" ")[1];

	jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
		if (err) {
			req.currentUser = null;
			next();
		} else {
			req.currentUser = user;
			next();
		}
	});
	// }
};


