'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class BrandWishlist extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			// define association here
      BrandWishlist.belongsTo(models.Brand);
			BrandWishlist.belongsTo(models.User);
		}
	}
  BrandWishlist.init({
    BrandId: DataTypes.INTEGER,
    UserId: DataTypes.INTEGER,
    isLiked: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'BrandWishlist',
  });
  return BrandWishlist;
};