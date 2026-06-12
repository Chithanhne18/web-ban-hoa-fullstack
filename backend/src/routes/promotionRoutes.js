const express = require('express');
const { validatePromotion, getAllPromotions, createPromotion, updatePromotionStatus, updatePromotion, getOccupiedProducts, getPromotionProducts, addPromotionProduct, removePromotionProduct } = require('../controllers/promotionController');
const router = express.Router();

router.get('/active-products', getOccupiedProducts);
router.post('/validate', validatePromotion);
router.get('/', getAllPromotions);
router.post('/', createPromotion);
router.put('/:id/status', updatePromotionStatus);
router.put('/:id', updatePromotion);
router.get('/:id/products', getPromotionProducts);
router.post('/:id/products', addPromotionProduct);
router.delete('/:id/products/:productId', removePromotionProduct);

module.exports = router;
