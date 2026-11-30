const express = require("express");
const multer = require("multer");
const wrapAsync = require("../utils/wrapasync.js");
const ExpressError = require("../utils/ExpressError.js");
const listingJoiSchema = require("../schema.js");
const { isLoggedIn } = require("../utils/middleware.js");
const listingController = require("../controllers/listings.js");
const { storage } = require("../cloudConfig.js");
const router = express.Router();
const upload = multer({ storage });

function validateListing(req, res, next) {
    const { error } = listingJoiSchema.validate(req.body);
    if (error) {
        const message = error.details.map((detail) => detail.message).join(", ");
        return next(new ExpressError(400, message));
    }
    next();
}

router.route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing)
    );

// New route (must be before /:id)
router.get("/new", isLoggedIn, wrapAsync(listingController.renderNewForm));

router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    );

// Edit route
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEditForm));

// Delete route
router.post("/:id/delete", wrapAsync(listingController.destroyListing));

module.exports = router;
