'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("GlobalSettings", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			platform_balance: {
				type: Sequelize.DECIMAL,
				defaultValue: 0,
			},
			midtrans_fee: {
				type: Sequelize.BIGINT,
				defaultValue: 0,
			},
			customer_service: {
				type: Sequelize.TEXT,
			},
			terms_of_services: {
				type: Sequelize.TEXT,
			},
			privacy_agreement: {
				type: Sequelize.TEXT,
			},
			faq: {
				type: Sequelize.TEXT,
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
    await queryInterface.dropTable('GlobalSettings');
  }
};