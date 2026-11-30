const Listing = require("../models/listing");
const renderPage = require("../utils/renderPage.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

let baseClient = null;

function getGeocodingClient() {
    const mapToken = process.env.MAP_TOKEN;
    if (!mapToken) {
        return null;
    }
    if (!baseClient) {
        baseClient = mbxGeocoding({ accessToken: mapToken });
    }
    return baseClient;
}

async function geocodeLocation(location) {
    if (!location) return null;
    const geocodingClient = getGeocodingClient();
    if (!geocodingClient) {
        console.warn("MAP_TOKEN is not set; skipping geocoding.");
        return null;
    }
    const response = await geocodingClient
        .forwardGeocode({
            query: location,
            limit: 1,
        })
        .send();
    return response.body.features && response.body.features.length
        ? response.body.features[0].geometry
        : null;
}

module.exports.index = async (req, res) => {
    const q = (req.query.q || "").trim();
    const filter = q
        ? (() => {
              const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              const regex = new RegExp(escaped, "i");
              return {
                  $or: [
                      { title: regex },
                      { location: regex },
                      { country: regex },
                      { description: regex },
                  ],
              };
          })()
        : {};
    const allListings = await Listing.find(filter);
    await renderPage(res, "listings/index.ejs", { allListings, searchQuery: q });
};

module.exports.renderNewForm = async (req, res) => {
    await renderPage(res, "listings/new.ejs");
};

module.exports.createListing = async (req, res) => {
    const geometry = await geocodeLocation(req.body.listing.location);
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    if (geometry) {
        newListing.geometry = geometry;
    }
    if (req.file) {
        let url = req.file.path;
        let filename = req.file.filename;
        console.log(url, "..", filename);
        newListing.image = { url, filename };
    }
    let savedListing = await newListing.save();
    console.log(savedListing);
    req.flash("success", "New listing is created.");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "That listing does not exist.");
        return res.redirect("/listings");
    }
    await renderPage(res, "listings/edit.ejs", { listing });
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const updateData = { ...req.body.listing };
    if (typeof updateData.image === "string") {
        if (updateData.image.trim()) {
            updateData.image = { url: updateData.image.trim() };
        } else {
            delete updateData.image;
        }
    }
    const geometry = await geocodeLocation(updateData.location);
    if (geometry) {
        updateData.geometry = geometry;
    }
    const listing = await Listing.findByIdAndUpdate(id, updateData, { runValidators: true });
    if (!listing) {
        req.flash("error", "That listing does not exist.");
        return res.redirect("/listings");
    }
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", "Listing updated successfully.");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndDelete(id);
    if (!listing) {
        req.flash("error", "That listing does not exist.");
        return res.redirect("/listings");
    }
    req.flash("success", "Listing deleted successfully.");
    res.redirect("/listings");
};

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if (!listing) {
        req.flash("error", "That listing does not exist.");
        return res.redirect("/listings");
    }
    await renderPage(res, "listings/show.ejs", { listing });
};
