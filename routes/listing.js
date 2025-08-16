const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../models/listing.js");
const { IsLoggedIn, isOwner, validateListing } = require("../middleware.js");
const { listingSchema } = require("../schema.js");

const User = require("../models/user.js");

//index route

router.get(
  "/",
  wrapAsync(async (req, res) => {
    const allListings = await Listing.find({ isApproved: true });

    res.render("listings/index.ejs", { allListings });
  })
);

// Pending routes
router.get(
  "/pending",
  IsLoggedIn,
  wrapAsync(async (req, res) => {
    const userId = req.user.id;
    const loggedInUser = await User.findById(userId); // Correctly use the User model

    if (loggedInUser.isAdmin) {
      const allListings = await Listing.find({ isApproved: false });

      res.render("listings/pending.ejs", { allListings });
    } else {
      res.render("error.ejs", { message: "You are not admin" });
    }
  })
);

//approved route

router.get(
  "/approve/:id",
  IsLoggedIn,

  wrapAsync(async (req, res) => {
    const listingId = req.params.id;

    const listing = await Listing.findById(listingId);
    // console.log(listing);
    if (listing) {
      // console.log(listing.owner);
      listing.isApproved = true;
      listing.save();
      req.flash("success", "your confession is approved");
      res.redirect("/listings");
    } else {
      res.render("error.ejs", {
        message: "all confessions has been approved ",
      });
    }
  })
);

//new route
router.get("/new", IsLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});

//show route

router.get(
  "/:id",
  IsLoggedIn,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("owner");
    if (!listing) {
      req.flash(
        "error",
        "We Are Really Sorry But App Jo Feelings Dhund Rahe Ho Wo Exist Nhi Karti"
      );
      res.redirect("/listings");
    }
    // console.log(listing);
    res.render("listings/show.ejs", { listing, currUser: req.user });
  })
);

//create route
router.post(
  "/",
  validateListing,
  wrapAsync(async (req, res, next) => {
    const newListing = new Listing(req.body.listing);
    // console.log(req.user);
    newListing.owner = req.user._id;
    newListing.isApproved = false;
    await newListing.save();
    req.flash(
      "success",
      "Confession is collected by admin it will posted soon on web !"
    );
    res.redirect("/listings");
  })
);

//pending route

// router.get(
//   "/pending",
//   // async (req, res, next) => {
//   //   let { id } = req.params;
//   //   const user = listingSchema.findById(id);
//   //   if (user.isAdmin) {
//   //     next();
//   //   } else {
//   //     req.flash("error", "you are not admin");
//   //   }
//   // },
//   async (req, res) => {
//     const allListings = await Listing.find({ isApproved: false });

//     console.log(allListings);
//     res.render("listings/pending.ejs", { allListings });
//   }
// );

//DELETE route
router.delete(
  "/:id",
  IsLoggedIn,

  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    // console.log(deletedListing);
    req.flash("error", "post deleted");
    res.redirect("/listings");
  })
);

// DELETE route for pending confessions
router.delete(
  "/delete/:id",
  IsLoggedIn,
  wrapAsync(async (req, res) => {
    const listingId = req.params.id;
    const listing = await Listing.findByIdAndDelete(listingId);

    if (listing) {
      req.flash("error", "Confession rejected");
      res.redirect("/listings");
    } else {
      res.render("error.ejs", {
        message: "All confessions have been approved",
      });
    }
  })
);

module.exports = router;
