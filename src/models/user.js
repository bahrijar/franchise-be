"use strict";
const bcrypt = require('bcrypt');
const { Model } = require("sequelize");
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
			User.belongsToMany(models.Item, { through: models.Order });
		}
	}
	User.init(
		{
			name: DataTypes.STRING,
			email: DataTypes.STRING,
			password: DataTypes.STRING,
			role: DataTypes.STRING,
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
					const salt = await bcrypt.genSalt(10); //whatever number you want
					user.password = await bcrypt.hash(user.password, salt);
				},
			},
		}
	);

	User.prototype.validPassword = async (password, hash) => {
		return await bcrypt.compare(password, hash);
	};

	return User;
};
