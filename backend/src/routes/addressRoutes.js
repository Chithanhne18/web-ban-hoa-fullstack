const express = require('express');
const { getAddresses, addAddress, deleteAddress } = require('../controllers/addressController');
const router = express.Router();

router.get('/', getAddresses);
router.post('/', addAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
