"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
	class Upload extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			// define association here
			Upload.hasMany(models.Brand, { foreignKey: "imageId" });
			Upload.hasMany(models.Item, { foreignKey: "imageId" });
			Upload.hasMany(models.Banner, { foreignKey: "imageId" });
			Upload.hasMany(models.Withdraw, { foreignKey: "imageId" });
		}
	}
	Upload.init(
		{
			path: DataTypes.STRING,
			filename: DataTypes.STRING,
		},
		{
			sequelize,
			modelName: "Upload",
			paranoid: true
		}
	);
	return Upload;
};
