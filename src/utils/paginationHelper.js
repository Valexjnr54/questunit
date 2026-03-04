const paginate = async (model, options = {}) => {
  const {
    page = 1,
    limit = 10,
    where = {},
    include = [],
    order = [["createdAt", "DESC"]],
  } = options;

  const pageNumber = parseInt(page, 10);
  const limitNumber = parseInt(limit, 10);
  const offset = (pageNumber - 1) * limitNumber;

  try {
    const { rows, count } = await model.findAndCountAll({
      where,
      include,
      limit: limitNumber,
      offset,
      order,
      distinct: true, // Ensures count returns the correct number
      col: "id", // Explicitly count by primary key
    });

    return {
      data: rows,
      totalCount: count,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / limitNumber),
      hasNextPage: pageNumber < Math.ceil(count / limitNumber),
      hasPreviousPage: pageNumber > 1,
      nextPage:
        pageNumber < Math.ceil(count / limitNumber) ? pageNumber + 1 : null,
      previousPage: pageNumber > 1 ? pageNumber - 1 : null,
    };
  } catch (error) {
    console.error("Pagination error:", error);
    throw new Error("Failed to paginate results");
  }
};

module.exports = paginate;
