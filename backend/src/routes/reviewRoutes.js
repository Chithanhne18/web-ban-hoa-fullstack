const express = require('express');
const { getProductReviews, addReview, getOrderReviews } = require('../controllers/reviewController');
const router = express.Router();

router.get('/product/:product_id', getProductReviews);
router.get('/order/:order_id', getOrderReviews);
router.post('/', addReview);

module.exports = router;
