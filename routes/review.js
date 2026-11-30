const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapasync.js");
const ExpressError = require("../utils/ExpressError.js");
const reviewJoiSchema = require("../schema.js").reviewSchema;
const { isLoggedIn } = require("../utils/middleware.js");
const reviewController = require("../controllers/reviews.js");

function validateReview(req, res, next) {
    const { error } = reviewJoiSchema.validate(req.body);
    if (error) {
        const message = error.details.map((detail) => detail.message).join(", ");
        return next(new ExpressError(400, message));
    }
    next();
}

// POST /listings/:id/reviews
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

// POST /listings/:id/reviews/:reviewId/delete
router.post("/:reviewId/delete", wrapAsync(reviewController.destroyReview));

module.exports = router;
