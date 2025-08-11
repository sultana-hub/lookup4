
const httpStatusCode = require("../helper/httpStatusCode");
const CategoryModel = require("../model/category");
const fs = require('fs').promises
const path = require('path')
const mongoose = require('mongoose')
const { categoryValidation } = require('../helper/validation');
const { error } = require("console");
class CategoryController {

    async createCategory(req, res) {
        try {
            const catdata = {
                categoryName: req.body.categoryName,
                description: req.body.description
            };

            const { error, value } = categoryValidation.validate(catdata);
            if (error) {
                return res.status(httpStatusCode.BadRequest).json({
                    status: false,
                    message: error.message
                });
            }

            const existCategory = await CategoryModel.findOne({ categoryName: value.categoryName });
            if (existCategory) {
                return res.status(httpStatusCode.Conflict).json({
                    status: false,
                    message: "Category already exists"
                });
            }

            const categoryData = new CategoryModel(value);
            const data = await categoryData.save();
            console.log("Docs in DB:", docs);
            return res.status(httpStatusCode.Create).json({
                status: true,
                message: "Category created successfully",
                data
            });

        } catch (error) {
            return res.status(httpStatusCode.InternalServerError).json({
                status: false,
                message: error.message
            });
        }
    }



    async updateCategory(req, res) {
        const { id } = req.params;
        const { categoryName } = req.body;

        try {
            if (!categoryName || categoryName.trim() === "") {
                console.log("categoryName required");
                return res.status(httpStatusCode.BadRequest).json({
                    message: error.message
                });
            }

            // Use aggregation to check for duplicate categoryName excluding the current ID
            const existingCategory = await CategoryModel.aggregate([
                {
                    $match: {
                        categoryName: categoryName,
                        _id: { $ne: new mongoose.Types.ObjectId(id) }
                    }
                },
                { $limit: 1 }
            ]);

            if (existingCategory.length > 0) {
                console.log("categoryName already exists");
                return res.redirect(`/category/${id}/edit`);
            }

            // Perform the update
            const updateResult = await CategoryModel.updateOne({ _id: id },

                {
                    $set: {
                        categoryName: categoryName

                    }
                }
            );

            if (updateResult.matchedCount === 0) {
                console.log("Category not found");
                return res.redirect('/category/list');
            }

            console.log("Category updated successfully");
            res.redirect('/category/list');

        } catch (error) {
            console.error("Update error:", error.message);
            res.redirect(`/category/${id}/edit`);
        }
    }

    async deleteCategory(req, res) {
        try {
            const id = req.params.id;

            // Step 1: Using aggregation to verify the category exists
            const existingCategory = await CategoryModel.aggregate([
                {
                    $match: { _id: new mongoose.Types.ObjectId(id) }
                },
                { $limit: 1 }
            ]);

            if (existingCategory.length === 0) {
                return res.status(httpStatusCode.NotFound).json({
                    status: false,
                    message: "Category not found"
                });
            }

            // Step 2: Proceeding to delete
            await CategoryModel.deleteOne({ _id: id });

            return res.status(httpStatusCode.Ok).json({
                status: true,
                message: "Category deleted successfully"
            });
        } catch (error) {
            return res.status(httpStatusCode.InternalServerError).json({
                status: false,
                message: error.message
            });
        }
    }

    async getAllCategories(req, res) {
        try {
            const categories = await CategoryModel.aggregate([
                {
                    $match: {}
                }
            ])
            return res.status(200).json({
                message: "Fetched successsfully",
                date: categories
            })
        } catch (error) {
            return res.status(httpStatusCode.InternalServerError).json({
                status: false,
                message: error.message
            });
        }
    }

    async getcategoryWithPost(req, res) {
        try {
            const categoriesWithPosts = await CategoryModel.aggregate([
                {
                    $lookup: {
                        from: 'posts',               // collection name for PostModel
                        localField: '_id',
                        foreignField: 'category',
                        as: 'posts'
                    }
                },
                {
                    $addFields: {
                        totalPosts: { $size: '$posts' }
                    }
                },
                {
                    $project: {
                        categoryName: 1,
                        description: 1,
                        totalPosts: 1,
                        posts: 1
                    }
                }
            ]);

            res.status(200).json({
                status: true,
                message: 'Categories with posts',
                data: categoriesWithPosts
            });

        } catch (error) {
            return res.status(httpStatusCode.InternalServerError).json({
                status: false,
                message: error.message
            });
        }
    }



}


module.exports = new CategoryController()