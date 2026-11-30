if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const ejs = require("ejs");
const session = require("express-session");
const ExpressError = require("./utils/ExpressError.js");
const MongoStore = require("connect-mongo").default || require("connect-mongo").MongoStore;
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const flash = require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const userRouter=require("./routes/user.js");

const dbUrl = process.env.ATLASDB_URL;
let dbPromise = null;

async function connectDB() {
    if (!dbUrl) {
        throw new Error("ATLASDB_URL environment variable is not set");
    }
    if (mongoose.connection.readyState === 1) return;
    if (!dbPromise) {
        dbPromise = mongoose.connect(dbUrl).then(() => {
            console.log("connected to DB");
        });
    }
    try {
        await dbPromise;
    } catch (err) {
        dbPromise = null;
        throw err;
    }
}

if (dbUrl) {
    connectDB().catch((err) => console.log(err));
}

app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/favicon.ico", (req, res) => res.status(204).end());
app.use(async (req, res, next) => {
    res.locals.currentPath = req.path;
    res.locals.success = [];
    res.locals.error = [];
    res.locals.currUser = undefined;
    await connectDB();
    next();
});
const sessionSecret = process.env.SECRET || process.env.SESSION_SECRET;
if (!sessionSecret && process.env.NODE_ENV === "production") {
    throw new Error("Set SECRET (or SESSION_SECRET) in the production environment.");
}

let store;
if (dbUrl) {
    store = MongoStore.create({
        mongoUrl: dbUrl,
        crypto: {
            secret: sessionSecret,
        },
        touchAfter: 24 * 3600,
    });

    store.on("error", (err) => {
        console.log("ERROR in MONGO SESSION STORE", err);
    });
}

app.use(session({
    store,
    secret: sessionSecret || "wanderlust-local-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7,
        secure: process.env.NODE_ENV === "production",
    },
}));
app.use(flash());
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.currUser = req.user;
    next();
});

// app.get("/demouser", async (req, res) => {
//     const existingUser = await User.findOne({ username: "delta-student" });
//     if (existingUser) {
//         return res.send(existingUser);
//     }

//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student",
//     });

//     let registeredUser = await User.register(fakeUser, "helloworld");
//     res.send(registeredUser);
// });





app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/",userRouter);

app.use((req, res, next) => {
    next(new ExpressError(404, "page not found!"));
});

app.use(async (err, req, res, next) => {
    console.error(err);
    const isInvalidId = err.name === "CastError";
    const statusCode = err.statusCode || (isInvalidId ? 400 : 500);
    const message = isInvalidId ? "Invalid listing ID." : (err.message || "Something went wrong!");
    try {
        const body = await ejs.renderFile(
            path.join(__dirname, "views", "error.ejs"),
            { statusCode, message }
        );
        res.status(statusCode).render("layouts/boilerplate.ejs", { ...res.locals, body });
    } catch (renderErr) {
        next(renderErr);
    }
});

if (require.main === module) {
    const port = process.env.PORT || 8080;
    app.listen(port, () => {
        console.log(`server is listening to the port ${port}`);
    });
}

module.exports = app;
