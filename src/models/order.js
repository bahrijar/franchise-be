'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Order.belongsTo(models.User)
      Order.belongsTo(models.Item)
    }
  }
  Order.init(
		{
			userId: DataTypes.INTEGER,
			itemId: DataTypes.INTEGER,
			price: DataTypes.INTEGER,
			statusPayment: DataTypes.STRING,
		},
		{
			sequelize,
			modelName: "Order",
			paranoid: true,
		}
	);
  return Order;
};