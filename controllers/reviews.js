const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.createReview = async (req, res) => {
    const { id } = req.params;
    const { rating, comment } = req.body.review || {};
    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found for that ID.");

    const review = new Review({
        comment: comment.trim(),
        rating: Number(rating),
        author: req.user._id,
    });
    await review.save();
    listing.reviews.push(review._id);
    await listing.save();
    req.flash("success", "Review added successfully.");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found for that ID.");

    const reviewExists = listing.reviews.some((item) => item.equals(reviewId));
    if (!reviewExists) throw new ExpressError(404, "Review not found for that listing.");

    await Review.findByIdAndDelete(reviewId);
    listing.reviews.pull(reviewId);
    await listing.save();
    req.flash("success", "Review deleted successfully.");
    res.redirect(`/listings/${listing._id}`);
};
