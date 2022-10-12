const { Op } = require("sequelize");
const { Brand, Upload, BrandWishlist, sequelize } = require("../models");
const {
	getPagination,
	getPagingData,
	modelIncludes,
	convertToSlug,
} = require("../utils");

class BrandWishlistController {
	static async myWishlist(req, res) {
		try {
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			const { page, pageSize, q, sort, direction, populate } =
				req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {
				UserId: req.currentUser.id,
			};

			let order = [];

			if (q) {
				where = {
					...where,
					[Op.or]: {
						"$Brand.name$": { [Op.iLike]: `%${q}%` },
					},
				};
			}

			if (sort && direction) {
				order = [...order, [...sort.split("."), direction]];
			}

			const include = modelIncludes(populate, sequelize);

			const items = await BrandWishlist.findAndCountAll({
				include: include,
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(items, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async postWishlist(req, res) {
		const t = await sequelize.transaction();
		try {
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			const { id } = req.params;

			const checkAlreadyLike = await BrandWishlist.findOne({
				where: { BrandId: id, UserId: req.currentUser.id },
				transaction: t,
			});

			if (checkAlreadyLike !== null) {
				res.status(200).json({ message: "OK", data: checkAlreadyLike });
			} else {
				const obj = {
					UserId: req.currentUser.id,
					BrandId: id,
					isLiked: true
				};

				const _res = await BrandWishlist.create(obj, { transaction: t });
				res.status(200).json({ message: "OK", data: _res });
			}
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async removeWishlist(req, res) {
		try {
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			const { id } = req.params;

			const _res = await BrandWishlist.destroy({
				where: { UserId: req.currentUser.id, BrandId: id },
			});

			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = BrandWishlistController;
