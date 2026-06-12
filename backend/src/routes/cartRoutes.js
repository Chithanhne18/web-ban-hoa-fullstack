const express = require('express');
const { getCart, addToCart, removeFromCart, updateQuantity, clearCart } = require('../controllers/cartController');
const router = express.Router();

router.get('/:user_id', getCart);
router.post('/', addToCart);
router.put('/:id', updateQuantity);
router.delete('/:id', removeFromCart);
router.delete('/clear/:user_id', clearCart);

module.exports = router;
