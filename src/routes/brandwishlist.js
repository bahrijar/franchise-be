const route = require("express").Router();
const { BrandWishlistController } = require("../controllers");

route.get("/", BrandWishlistController.myWishlist);
route.post("/:id/post", BrandWishlistController.postWishlist);
route.delete("/:id/remove", BrandWishlistController.removeWishlist);

module.exports = route;
