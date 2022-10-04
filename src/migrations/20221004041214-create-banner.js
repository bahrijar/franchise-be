'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Banners", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			title: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			startDate: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			endDate: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			publishedAt: {
				allowNull: true,
				type: Sequelize.DATE,
			},
			requestedSeller: {
				allowNull: true,
				type: Sequelize.INTEGER,
			},
			imageId: {
				type: Sequelize.INTEGER,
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
    await queryInterface.dropTable('Banners');
  }
};