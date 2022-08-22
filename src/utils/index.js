const getPagination = (page, pageSize) => {
	const limit = pageSize ? parseInt(pageSize) : 10;
	const offset =
		page && parseInt(page) === 1 ? 0 : parseInt(page) * limit - limit;

	return { limit, offset: offset || 0 };
};

const getPagingData = (data, page, pageSize) => {
	const { count, rows } = data;
	const currentPage = page ? parseInt(page) : 1;
	const totalPages = Math.ceil(count / pageSize);

	return {
		message: "OK",
		data: rows,
		meta: {
			pagination: {
				page: currentPage,
				pageSize,
				totalPages,
				total: count,
			},
		},
	};
};

module.exports = {getPagination, getPagingData}
