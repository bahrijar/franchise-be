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
			Item.belongsTo(models.Upload, { foreignKey: "imageId" });
			Item.belongsToMany(models.User, { through: models.Order });
		}
	}
	Item.init(
		{
			name: DataTypes.STRING,
			price: DataTypes.BIGINT,
			description: DataTypes.TEXT,
			imageId: DataTypes.INTEGER,
			UserId: DataTypes.INTEGER,
			BrandId: DataTypes.INTEGER,
		},
		{
			sequelize,
			modelName: "Item",
			paranoid: true,
		}
	);
	return Item;
};
