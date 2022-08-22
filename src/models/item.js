"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
	class Item extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			// define association here
			Item.belongsTo(models.User);
			Item.belongsTo(models.Brand);
			Item.belongsToMany(models.User, { through: models.Order });
		}
	}
	Item.init(
		{
			name: DataTypes.STRING,
			quantity: DataTypes.INTEGER,
			price: DataTypes.BIGINT,
			image: DataTypes.STRING,
			userId: DataTypes.INTEGER,
			brandId: DataTypes.INTEGER,
		},
		{
			sequelize,
			modelName: "Item",
		}
	);
	return Item;
};
