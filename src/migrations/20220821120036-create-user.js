'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Users", {
			id: {
				allowNull: false,
				autoIncrement: true,
				primaryKey: true,
				type: Sequelize.INTEGER,
			},
			name: {
				type: Sequelize.STRING,
			},
			email: {
				type: Sequelize.STRING,
				allowNull: false,
				unique: true,
			},
			password: {
				type: Sequelize.STRING,
				allowNull: false,
			},
			phoneNumber: {
				type: Sequelize.STRING,
				allowNull: true,
			},
			role: {
				allowNull: false,
				type: Sequelize.ENUM("buyer", "seller", "admin"),
				defaultValue: "buyer",
			},
			imageId: {
				type: Sequelize.INTEGER,
				allowNull: true,
			},
			balance: {
				type: Sequelize.DECIMAL,
				allowNull: false,
				defaultValue: 0,
			},
			bank_account: {
				type: Sequelize.STRING,
				allowNull: true,
			},
			bank_name: {
				type: Sequelize.STRING,
				allowNull: true,
			},
			legal_number: {
				type: Sequelize.STRING,
				allowNull: true,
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
    await queryInterface.dropTable('Users');
  }
};