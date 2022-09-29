'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class GlobalSetting extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  GlobalSetting.init({
    platform_balance: DataTypes.DECIMAL,
    midtrans_fee: DataTypes.BIGINT,
    customer_service: DataTypes.TEXT,
    terms_of_services: DataTypes.TEXT,
    privacy_agreement: DataTypes.TEXT,
    faq: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'GlobalSetting',
  });
  return GlobalSetting;
};