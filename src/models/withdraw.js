'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Withdraw extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
			Withdraw.belongsTo(models.User);
			Withdraw.belongsTo(models.Upload, { foreignKey: "imageId" });
    }
  }
  Withdraw.init(
		{
			trxId: DataTypes.STRING,
			amount: {
				allowNull: false,
				type: DataTypes.BIGINT,
			},
			UserId: {
				allowNull: false,
				type: DataTypes.INTEGER,
			},
			status: DataTypes.ENUM("Pengajuan Diproses", "Gagal", "Berhasil"),
			reason: DataTypes.TEXT,
			imageId: DataTypes.INTEGER,
			bankName: DataTypes.STRING,
			bankAccount: DataTypes.STRING,
		},
		{
			sequelize,
			modelName: "Withdraw",
		}
	);
  return Withdraw;
};