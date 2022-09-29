'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Withdraws", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			trxId: {
				type: Sequelize.STRING,
			},
			amount: {
				type: Sequelize.BIGINT,
			},
			UserId: {
				type: Sequelize.INTEGER,
			},
			status: {
				type: Sequelize.ENUM("Pengajuan Diproses", "Gagal", "Berhasil"),
				defaultValue: "Pengajuan Diproses",
			},
			reason: {
				type: Sequelize.TEXT,
			},
			imageId: {
				type: Sequelize.INTEGER,
			},
			bankName: {
				type: Sequelize.STRING,
			},
			bankAccount: {
				type: Sequelize.STRING,
			},
			createdAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			updatedAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
		});
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Withdraws');
  }
};