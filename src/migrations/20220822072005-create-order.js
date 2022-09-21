'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Orders", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			trxId: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			UserId: {
				allowNull: false,
				type: Sequelize.INTEGER,
			},
			ItemId: {
				allowNull: false,
				type: Sequelize.INTEGER,
			},
			price: {
				allowNull: false,
				type: Sequelize.INTEGER,
				defaultValue: 0,
			},
			fee: {
				allowNull: false,
				type: Sequelize.INTEGER,
				defaultValue: 0,
			},
			statusPayment: {
				allowNull: false,
				type: Sequelize.ENUM("cicilan", "dp", "cash"),
			},
			status: {
				allowNull: false,
				type: Sequelize.ENUM(
					"Menunggu Pembayaran",
					"Pengajuan Diproses",
					"Terdaftar",
					"Dibatalkan",
					"Kedaluwarsa"
				),
				defaultValue: "Menunggu Pembayaran",
			},
			createdAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			updatedAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			deletedAt: {
				allowNull: true,
				type: Sequelize.DATE,
			},
		});
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Orders');
  }
};