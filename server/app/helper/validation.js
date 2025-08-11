const Joi = require('joi');

const categoryValidation = Joi.object({
    categoryName: Joi.string().required().min(3).trim(),
    description:Joi.string().optional().trim(),
})

const postValidation = Joi.object({
  title: Joi.string().required(),
  content: Joi.string().optional(),
  tags: Joi.string().optional()
});

 const commentValidation=Joi.object({
  text:Joi.string().required().trim(),
 })





module.exports = { postValidation, categoryValidation,commentValidation}