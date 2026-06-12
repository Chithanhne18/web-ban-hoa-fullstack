const express = require('express');
const { getAllUsers, updateUserRole, getUserById, updateProfile, changePassword } = require('../controllers/userController');
const router = express.Router();

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', updateProfile);
router.put('/:id/password', changePassword);
router.put('/:id/role', updateUserRole);

module.exports = router;
