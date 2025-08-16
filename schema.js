const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    year: Joi.number().required().min(1).max(4),
    branch: Joi.string().required(),
  }).required(),
});
