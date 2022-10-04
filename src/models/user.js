"use strict";
const { Model } = require("sequelize");
const { decryptData, encryptData } = require("../utils/bcrypt");
module.exports = (sequelize, DataTypes) => {
	class User extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			// define association here
			User.hasMany(models.Item);
			User.hasOne(models.Brand);
			User.hasMany(models.Order);
			User.belongsTo(models.Upload, { foreignKey: "imageId" });
			User.hasMany(models.Banner, { foreignKey: "requestedSeller" });
			User.hasMany(models.BrandWishlist);
			User.hasMany(models.Withdraw);
		}
	}
	User.init(
		{
			name: DataTypes.STRING,
			email: DataTypes.STRING,
			password: DataTypes.STRING,
			phoneNumber: DataTypes.STRING,
			legal_number: DataTypes.STRING,
			role: DataTypes.STRING,
			bank_account: DataTypes.STRING,
			bank_name: DataTypes.STRING,
			balance: DataTypes.DECIMAL,
			imageId: DataTypes.INTEGER,
		},
		{
			sequelize,
			modelName: "User",
			paranoid: true,
			hooks: {
				beforeCreate: async (user) => {
					const { email } = user;
					const _res = await User.findOne({ where: { email } });
					if (_res !== null) {
						throw new Error("User already exist");
					}
					user.password = encryptData(user.password + process.env.SECRET_KEY);
				},
			},
		}
	);

	User.prototype.validPassword = (password, hash) => {
		return decryptData(password + process.env.SECRET_KEY, hash);
	};

	return User;
};
