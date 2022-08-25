const route = require("express").Router();
const { UserController } = require("../controllers");

route.get("/", UserController.findAll);
route.get("/:id", UserController.findOne);
route.put("/:id", UserController.update);


module.exports = route;
