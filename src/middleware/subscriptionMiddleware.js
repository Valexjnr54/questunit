const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const { errorMessage } = require("@/helpers/utilityFunctions");

const checkActiveSubscription = async (req, res, next) => {
  try {
    const activeSubscription = await db.UserSubscription.findOne({
      where: {
        userId: req.user.id,
        status: "active",
        endDate: {
          [db.Sequelize.Op.gt]: new Date(),
        },
      },
    });

    if (!activeSubscription) {
      // throw new CustomError(403, "You do not have an active subscription");
      return res
        .status(401)
        .json(errorMessage(null, "You do not have an active subscription"));
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { checkActiveSubscription };
