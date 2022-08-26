'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Brands", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			name: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			description: {
				allowNull: true,
				type: Sequelize.TEXT,
			},
			slug: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			totalEmployees: {
				allowNull: false,
				type: Sequelize.INTEGER,
			},
			startOperation: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			category: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			imageId: {
				type: Sequelize.INTEGER,
			},
			UserId: {
				allowNull: false,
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
			deletedAt: {
				allowNull: true,
				type: Sequelize.DATE,
			},
		});
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Brands');
  }
};