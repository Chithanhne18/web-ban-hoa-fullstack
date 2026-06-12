const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/', orderController.createOrder); // Khách đặt hàng
router.get('/vnpay_return', orderController.vnpayReturn); // Xử lý VNPay Callback
router.get('/', orderController.getAllOrders); // Admin xem tất cả
router.get('/user/:user_id', orderController.getUserOrders); // Khách hàng xem đơn của mình
router.get('/:id', orderController.getOrderDetails); // Xem chi tiết
router.put('/:id/status', orderController.updateOrderStatus); // Đổi trạng thái
router.post('/:id/cancel-payment', orderController.cancelPayment); // Hủy ngang lúc hiển thị QR
router.post('/:id/refund', orderController.processRefund); // Xử lý Hoàn tiền UC18

module.exports = router;
