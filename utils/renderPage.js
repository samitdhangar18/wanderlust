const path = require("path");
const ejs = require("ejs");

/**
 * Render an EJS view template inside the shared boilerplate layout.
 */
async function renderPage(res, template, locals = {}) {
    const pageLocals = { ...res.locals, ...locals };
    const body = await ejs.renderFile(path.join(__dirname, "..", "views", template), pageLocals);
    res.render("layouts/boilerplate.ejs", { ...pageLocals, body });
}

module.exports = renderPage;
