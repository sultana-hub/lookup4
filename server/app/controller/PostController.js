const mongoose = require('mongoose');
const CategoryModel = require('../model/category');
const PostModel = require('../model/post');
const { postValidation } = require('../helper/validation');



class PostController {
    //create post
    async createPost(req, res) {
        try {
            const { categoryId } = req.params;

            // Validate MongoDB ObjectId format
            if (!mongoose.Types.ObjectId.isValid(categoryId)) {
                return res.status(400).json({
                    status: false,
                    message: 'Invalid category ID format'
                });
            }

            // Check if category exists
            const category = await CategoryModel.findById(categoryId);
            if (!category) {
                return res.status(404).json({
                    status: false,
                    message: 'Category not found'
                });
            }

            // Validate request body (title, content, tags)
            const { error, value } = postValidation.validate(req.body);
            if (error) {
                return res.status(400).json({
                    status: false,
                    message: error.message
                });
            }

            // Create the post
            const newPost = await PostModel.create({
                title: value.title,
                content: value.content,
                tags: value.tags,
                category: category._id,   // Directly from params
                user: req.user._id        // From auth middleware
            });

            // Aggregate with category details
            const postWithCategory = await PostModel.aggregate([
                { $match: { _id: new mongoose.Types.ObjectId(newPost._id) } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: '_id',
                        as: 'categoryDetails'
                    }
                },
                { $unwind: '$categoryDetails' }
            ]);

            return res.status(201).json({
                status: true,
                message: 'Post created successfully',
                data: postWithCategory[0]
            });

        } catch (err) {
            return res.status(500).json({
                status: false,
                message: err.message
            });
        }
    }

    //update post by owner
    async updatePost(req, res) {
        try {
            const { postId } = req.params;

            // Validate ObjectId format
            if (!mongoose.Types.ObjectId.isValid(postId)) {
                return res.status(400).json({ status: false, message: 'Invalid post ID format' });
            }

            // Validate body fields
            const { error, value } = postValidation.validate(req.body);
            if (error) {
                return res.status(400).json({ status: false, message: error.message });
            }

            // Find post and check ownership
            const post = await PostModel.findById(postId);
            if (!post) {
                return res.status(404).json({ status: false, message: 'Post not found' });
            }
            if (post.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({ status: false, message: 'You are not the author of this post' });
            }

            // If category is being changed, verify it exists
            if (value.category && !mongoose.Types.ObjectId.isValid(value.category)) {
                return res.status(400).json({ status: false, message: 'Invalid category ID format' });
            }
            if (value.category) {
                const categoryExists = await CategoryModel.findById(value.category);
                if (!categoryExists) {
                    return res.status(404).json({ status: false, message: 'Category not found' });
                }
            }

            // Update post
            Object.assign(post, value);
            const updatedPost = await post.save();

            return res.status(200).json({
                status: true,
                message: 'Post updated successfully',
                data: updatedPost
            });

        } catch (err) {
            return res.status(500).json({ status: false, message: err.message });
        }
    }


    //delete post 

    async deletePost(req, res) {
        try {
            const { postId } = req.params;

            // Validate ObjectId format
            if (!mongoose.Types.ObjectId.isValid(postId)) {
                return res.status(400).json({ status: false, message: 'Invalid post ID format' });
            }

            // Find post
            const post = await PostModel.findById(postId);
            if (!post) {
                return res.status(404).json({ status: false, message: 'Post not found' });
            }

            // Ensure the logged-in user is the author
            if (post.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({ status: false, message: 'You are not the author of this post' });
            }

            // Delete post
            await post.deleteOne();

            return res.status(200).json({
                status: true,
                message: 'Post deleted successfully'
            });

        } catch (err) {
            return res.status(500).json({ status: false, message: err.message });
        }
    }
    //like post 

    async likePost(req, res) {
        try {
            const post = await PostModel.findById(req.params.id);

            // Remove from unlikes if user had unliked before
            post.unlikes = post.unlikes.filter(unlike => unlike.user.toString() !== req.user._id);

            if (post.likes.some(like => like.user.toString() === req.user._id)) {
                return res.status(400).json({ message: 'Post already liked by this user' });
            }
            post.likes = post.likes.filter(like => like?.user);
            post.likes.unshift({ user: req.user._id });

            await post.save();

            res.json(post);
        } catch (error) {
            console.error(error.message);
            res.status(500).send('Server Error');
        }
    }

    async postWithSortedLikes(req, res) {
        try {
            const blogPosts = await PostModel.aggregate([
                {
                    $addFields: {
                        likesCount: { $size: { $ifNull: ["$likes", []] } }
                    }
                },
                {
                    $sort: { likesCount: -1 }
                }
            ]);

            res.status(200).json({
                status: true,
                data: blogPosts
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).send('Server Error');
        }
    }

}

module.exports = new PostController()