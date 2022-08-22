require("dotenv").config();
const express = require("express");
const app = express();

const port = process.env.PORT || 3001;

const routes = require("./routes");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/api', routes)

app.listen(port, () => {
	console.log(`Your ${process.env.NODE_ENV} server listening on port ${port}`);
});

