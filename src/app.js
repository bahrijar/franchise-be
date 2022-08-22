require("dotenv").config();
const path = require('path');
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const routes = require("./routes");

const { multerMiddleware } = require("./middlewares");

const port = process.env.PORT || 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.set("uploads", path.join(__dirname, "../uploads"));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use(multerMiddleware);

app.use("/api", routes);

app.listen(port, () => {
	console.log(`Your ${process.env.NODE_ENV} server listening on port ${port}`);
});
