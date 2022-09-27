require("dotenv").config();
const path = require('path');
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const routes = require("./routes");

const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./config/swagger.json");

const { multerMiddleware, authenticatedAccessToken } = require("./middlewares");

const port = process.env.PORT || 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.set("uploads", path.join(__dirname, "../uploads"));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use(multerMiddleware);

app.use((req, res, next) => {
	res.setHeader('Access-Control-Allow-Origin', '*');
	res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
	res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
	res.setHeader('Access-Control-Allow-Credentials', true);

	next();
})


app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get("/", (req, res) => {
	res.status(404).send("BUKA FRANCHISE SERVICE");
});

app.use("/api", authenticatedAccessToken, routes);

app.listen(port, () => {
	console.log(`Your ${process.env.NODE_ENV} server listening on port ${port}`);
});
