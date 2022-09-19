"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
	class Brand extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			// define association here
			Brand.hasMany(models.Item);
			Brand.belongsTo(models.User);
			Brand.belongsTo(models.Upload, { foreignKey: "imageId" });
			Brand.hasMany(models.BrandWishlist);
		}
	}
	Brand.init(
		{
			name: DataTypes.STRING,
			slug: DataTypes.STRING,
			description: DataTypes.TEXT,
			totalEmployees: DataTypes.INTEGER,
			startOperation: DataTypes.DATE,
			imageId: DataTypes.INTEGER,
			UserId: DataTypes.INTEGER,
			category: DataTypes.STRING,
		},
		{
			sequelize,
			modelName: "Brand",
			paranoid: true,
		}
	);
	return Brand;
};
