const express = require('express')
const CategoryController = require('../controller/CategoryController')
const { AuthCheck } = require('../middleware/auth')
const PostController = require('../controller/PostController')
const router = express.Router()

//create post
router.post('/category/create', AuthCheck, CategoryController.createCategory)
//get All categories
router.get('/categories', AuthCheck, CategoryController.getAllCategories)
//create post 
router.post('/categories/:categoryId/posts', AuthCheck, PostController.createPost)
//get category with post
router.get('/category-with-post', AuthCheck, CategoryController.getcategoryWithPost)
//update post by woner of the post
router.put('/post/:postId',AuthCheck,PostController.updatePost)
//delete post 
router.delete('/delete-post/:postId',AuthCheck,PostController.deletePost)
//like post
router.put('/like/post/:id', AuthCheck, PostController.likePost)

// post with sorted likes
router.get('/post-sorted-likes',AuthCheck,PostController.postWithSortedLikes)
module.exports = router