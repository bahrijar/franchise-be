"use strict";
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
			User.hasMany(models.Item)
			User.belongsToMany(models.Item, {through: models.Order})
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
				},
			},
		}
	);

	return User;
};
