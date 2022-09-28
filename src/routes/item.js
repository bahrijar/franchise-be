const route = require("express").Router();
const { ItemController } = require("../controllers");

route.get("/", ItemController.findAll);
route.get("/mostlike", ItemController.findAllMostSold);
route.get("/:id", ItemController.findOne);
route.post("/", ItemController.create);
route.put("/:id", ItemController.update);
route.delete("/:id", ItemController.delete);

module.exports = route;
