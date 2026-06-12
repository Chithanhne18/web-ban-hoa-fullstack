import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';
import { CartContext } from '../contexts/CartContext';

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoDetails, setPromoDetails] = useState(null);
  const [messageCard, setMessageCard] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [selectedItems, setSelectedItems] = useState([]);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [showQRModal, setShowQRModal] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);
  
  // New inline address state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ receiver_name: '', phone: '', province: '', district: '', ward: '', street_address: '', is_default: true });

  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const location = useLocation();
  const { showAlert } = useContext(ModalContext);
  const { fetchCartCount } = useContext(CartContext);

  useEffect(() => {
    const checkAuth = async () => {
      if (!user) {
        await showAlert('Vui lòng đăng nhập để xem giỏ hàng!');
        navigate('/login');
        return;
      }
      fetchCart();
      fetchAddresses();
    };
    checkAuth();
  }, [navigate, showAlert]);

  const fetchCart = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/cart/${user.id}`);
      setCart(res.data);
      
      const params = new URLSearchParams(location.search);
      const buyNowId = params.get('buyNow');
      if (buyNowId) {
        // Chỉ select mặt hàng tương ứng
        const itemToBuy = res.data.find(i => String(i.id) === String(buyNowId));
        if (itemToBuy) {
          setSelectedItems([itemToBuy.cart_item_id]);
        } else {
          setSelectedItems(res.data.map(i => i.cart_item_id));
        }
      } else {
        // Nếu không đi từ Đặt ngay, chọn tất cả
        setSelectedItems(res.data.map(i => i.cart_item_id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/addresses?user_id=${user.id}`);
      setAddresses(res.data);
      const def = res.data.find(a => a.is_default);
      if (def) setSelectedAddress(def.id);
      else if (res.data.length > 0) setSelectedAddress(res.data[0].id);
      else setShowAddressForm(true); // Show form if no addresses exist
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateQuantity = async (id, newQuantity) => {
    try {
      await axios.put(`http://localhost:5000/api/cart/${id}`, { quantity: newQuantity });
      await fetchCart();
    } catch (error) {
      await showAlert('Lỗi cập nhật số lượng');
    }
  };

  const handleRemove = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/cart/${id}`);
      await fetchCart();
      await fetchCartCount();
      // Remove from selected list if present
      setSelectedItems(prev => prev.filter(itemId => itemId !== id));
    } catch (error) {
      await showAlert('Lỗi xóa sản phẩm');
    }
  };

  const applyPromo = async () => {
    if (!promoCode) return;
    try {
      const res = await axios.post('http://localhost:5000/api/promotions/validate', { code: promoCode });
      setPromoDetails(res.data);
      await showAlert(`Đã áp dụng mã giảm ${Math.round(Number(res.data.discount_percent))}%`);
    } catch (error) {
      await showAlert(error.response?.data?.message || 'Mã không hợp lệ');
      setPromoDetails(null);
    }
  };

  const handleSaveInlineAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/addresses', { ...newAddress, user_id: user.id });
      await fetchAddresses();
      setShowAddressForm(false);
      // The new address might not be default if there are others, so select the one we just made
      if (res.data && res.data.id) {
        setSelectedAddress(res.data.id);
      }
    } catch (err) {
      await showAlert('Lỗi thêm địa chỉ');
    }
  };

  const selectedCartItems = cart.filter(item => selectedItems.includes(item.cart_item_id));

  // Tạm tính chỉ trên các items được chọn. Chú ý tính giá discount_price nếu có.
  const subtotal = selectedCartItems.reduce((sum, item) => sum + (item.discount_price ? item.discount_price : item.price) * item.quantity, 0);
  
  let discountAmount = 0;
  if (promoDetails) {
    if (promoDetails.product_ids && promoDetails.product_ids.length > 0) {
      const eligibleSubtotal = selectedCartItems.reduce((sum, item) => {
        if (promoDetails.product_ids.includes(item.product_id)) {
          return sum + (item.discount_price ? item.discount_price : item.price) * item.quantity;
        }
        return sum;
      }, 0);
      discountAmount = (eligibleSubtotal * promoDetails.discount_percent) / 100;
    } else {
      discountAmount = (subtotal * promoDetails.discount_percent) / 100;
    }
  }

  const shippingFee = subtotal > 0 ? 30000 : 0;
  const totalAmount = subtotal - discountAmount + shippingFee;

  const toggleSelection = (id) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCheckout = async () => {
    if (selectedCartItems.length === 0) return await showAlert('Vui lòng chọn ít nhất 1 sản phẩm để thanh toán!');
    if (!selectedAddress) return await showAlert('Vui lòng chọn hoặc thêm địa chỉ giao hàng!');
    if (!deliveryDate || !deliveryTime) return await showAlert('Vui lòng chọn Ngày và Giờ nhận hoa!');

    const addressObj = addresses.find(a => a.id === Number(selectedAddress));
    try {
      let delivery_at = null;
      if (deliveryDate && deliveryTime) {
        delivery_at = `${deliveryDate}T${deliveryTime}:00`;
      } else if (deliveryDate) {
        delivery_at = `${deliveryDate}T00:00:00`;
      }

      const res = await axios.post('http://localhost:5000/api/orders', {
        user_id: user.id,
        items: selectedCartItems,
        address: addressObj,
        message_card: messageCard,
        subtotal,
        discount_amount: discountAmount,
        shipping_fee: shippingFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        delivery_at
      });
      
      if (res.data.payment_url) {
        // Redirect to mocked VNPay/Momo URL
        window.location.href = res.data.payment_url;
      } else if (paymentMethod === 'MANUAL_QR') {
        setCreatedOrderId(res.data.order_id);
        setShowQRModal(true);
      } else {
        await fetchCartCount(); // Cập nhật lại số lượng giỏ hàng
        await showAlert('Đặt hàng thành công!');
        navigate('/orders');
      }
    } catch (error) {
      await showAlert('Lỗi khi đặt hàng');
    }
  };

  const handleQRModalClose = async () => {
    setShowQRModal(false);
    await fetchCartCount();
    await showAlert('Cảm ơn bạn! Chúng tôi sẽ kiểm tra đối soát và xác nhận đơn hàng sớm nhất.');
    navigate('/orders');
  };

  const handleQRCancel = async () => {
    try {
      await axios.post(`http://localhost:5000/api/orders/${createdOrderId}/cancel-payment`);
      setShowQRModal(false);
      await fetchCart();
      await fetchCartCount();
      await showAlert('Đã hủy thanh toán và khôi phục Giỏ hàng để bạn đổi phương thức!');
    } catch (error) {
      await showAlert('Lỗi khi hủy đơn hàng');
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
      <div style={{ flex: '2 1 600px', minWidth: '0' }}>
        <h2 className="serif-text" style={{ color: 'var(--text-dark)', marginBottom: '20px' }}>Giỏ Hàng Của Bạn</h2>
        
        {cart.length === 0 ? <div style={{ background: 'white', padding: '40px', borderRadius: '12px', textAlign: 'center', border: '1px solid #eaeaea' }}><p style={{ fontSize: '18px', color: 'var(--text-light)' }}>Giỏ hàng đang trống.</p><Link to="/products" className="btn-filled-green">Tiếp tục mua sắm</Link></div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {cart.map(item => (
              <div key={item.cart_item_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px', border: '1px solid #eaeaea', borderRadius: '12px', background: 'white' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedItems.includes(item.cart_item_id)} 
                    onChange={() => toggleSelection(item.cart_item_id)} 
                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                  />
                  <img src={item.image_url} alt={item.name} style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px' }} />
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{item.name}</h4>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <p style={{ margin: 0, color: 'var(--primary-green)', fontWeight: 'bold', fontSize: '16px' }}>
                        {Number(item.discount_price ? item.discount_price : item.price).toLocaleString('vi-VN')} đ
                      </p>
                      {item.discount_price && (
                        <p style={{ margin: 0, color: '#999', textDecoration: 'line-through', fontSize: '14px' }}>
                          {Number(item.price).toLocaleString('vi-VN')} đ
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{ display: 'flex', border: '1px solid #eaeaea', borderRadius: '6px', overflow: 'hidden' }}>
                    <button disabled={item.quantity <= 1} onClick={() => handleUpdateQuantity(item.cart_item_id, item.quantity - 1)} style={{ padding: '8px 12px', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', background: '#fcfcfc', border: 'none', borderRight: '1px solid #eaeaea', opacity: item.quantity <= 1 ? 0.5 : 1 }}>-</button>
                    <span style={{ padding: '8px 15px', background: 'white' }}>{item.quantity}</span>
                    <button disabled={item.quantity >= item.stock} onClick={() => handleUpdateQuantity(item.cart_item_id, item.quantity + 1)} style={{ padding: '8px 12px', cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer', background: '#fcfcfc', border: 'none', borderLeft: '1px solid #eaeaea', opacity: item.quantity >= item.stock ? 0.5 : 1 }}>+</button>
                  </div>
                  <button onClick={() => handleRemove(item.cart_item_id)} className="btn-filled-green" style={{ background: '#fff', color: '#e74c3c', border: '1px solid #e74c3c' }}>Xóa</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ flex: '1 1 350px', minWidth: '0' }}>
        <div style={{ position: 'sticky', top: '20px', background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #eaeaea' }}>
          <h3 style={{ borderBottom: '1px solid #eaeaea', paddingBottom: '15px', margin: '0 0 20px 0', color: 'var(--text-dark)' }}>Thông Tin Giao Hàng</h3>
          
          <div style={{ marginBottom: '25px' }}>
            {showAddressForm ? (
              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #eaeaea' }}>
                <h4 style={{ margin: '0 0 15px 0', color: 'var(--primary-green)' }}>Nhập Địa Chỉ Mới</h4>
                <form onSubmit={handleSaveInlineAddress}>
                  <input type="text" placeholder="Họ và Tên người nhận" required value={newAddress.receiver_name} onChange={e => setNewAddress({...newAddress, receiver_name: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  <input type="text" placeholder="Số Điện Thoại" required value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input type="text" placeholder="Tỉnh/Thành" required value={newAddress.province} onChange={e => setNewAddress({...newAddress, province: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', minWidth: 0 }} />
                    <input type="text" placeholder="Quận/Huyện" required value={newAddress.district} onChange={e => setNewAddress({...newAddress, district: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', minWidth: 0 }} />
                  </div>
                  <input type="text" placeholder="Phường/Xã" required value={newAddress.ward} onChange={e => setNewAddress({...newAddress, ward: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  <input type="text" placeholder="Số nhà, Tên đường..." required value={newAddress.street_address} onChange={e => setNewAddress({...newAddress, street_address: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    {addresses.length > 0 && (
                      <button type="button" onClick={() => setShowAddressForm(false)} style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', padding: 0 }}>Hủy</button>
                    )}
                    <button type="submit" className="btn-filled-green">Lưu & Dùng Địa Chỉ Này</button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Giao đến:</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <select value={selectedAddress} onChange={e => setSelectedAddress(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}>
                    {addresses.map(a => (
                      <option key={a.id} value={a.id}>{a.receiver_name} - {a.phone} ({a.street_address}, {a.ward}, {a.district}, {a.province})</option>
                    ))}
                  </select>
                  <button onClick={() => setShowAddressForm(true)} className="btn-outline-green" style={{ padding: '12px', whiteSpace: 'nowrap' }}>+ Mới</button>
                </div>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '25px' }}>
             <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Thời gian giao hàng <span style={{color: 'red'}}>*</span></label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input type="date" required value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} min={new Date().toISOString().split('T')[0]} />
              <input type="time" required value={deliveryTime} onChange={e => setDeliveryTime(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} />
            </div>
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Thông điệp ghi lên thiệp (Tùy chọn):</label>
            <textarea value={messageCard} onChange={e => setMessageCard(e.target.value)} rows="3" style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none', boxSizing: 'border-box' }} placeholder="VD: Chúc mừng sinh nhật..."></textarea>
          </div>

          <div style={{ marginBottom: '25px' }}>
             <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Mã giảm giá:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input type="text" placeholder="Nhập mã (VD: TET2026)" value={promoCode} onChange={e => setPromoCode(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }} />
              <button onClick={applyPromo} className="btn-filled-green">Áp dụng</button>
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500', fontSize: '14px' }}>Phương thức thanh toán:</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px', border: paymentMethod === 'COD' ? '1px solid var(--primary-green)' : '1px solid #eaeaea', borderRadius: '6px', background: paymentMethod === 'COD' ? '#fbfdfb' : 'transparent' }}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="COD" 
                  checked={paymentMethod === 'COD'} 
                  onChange={(e) => setPaymentMethod(e.target.value)} 
                />
                <span style={{ fontSize: '14px' }}>Thanh toán khi nhận hàng (COD)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px', border: paymentMethod === 'MANUAL_QR' ? '1px solid var(--primary-green)' : '1px solid #eaeaea', borderRadius: '6px', background: paymentMethod === 'MANUAL_QR' ? '#fbfdfb' : 'transparent' }}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="MANUAL_QR" 
                  checked={paymentMethod === 'MANUAL_QR'} 
                  onChange={(e) => setPaymentMethod(e.target.value)} 
                />
                <span style={{ fontSize: '14px' }}>Chuyển khoản QR (Thủ công)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px', border: paymentMethod === 'ONLINE' ? '1px solid var(--primary-green)' : '1px solid #eaeaea', borderRadius: '6px', background: paymentMethod === 'ONLINE' ? '#fbfdfb' : 'transparent' }}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="ONLINE" 
                  checked={paymentMethod === 'ONLINE'} 
                  onChange={(e) => setPaymentMethod(e.target.value)} 
                />
                <span style={{ fontSize: '14px' }}>Thanh toán Online (VNPay Test)</span>
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-light)' }}>Tạm tính:</span>
            <span style={{ fontWeight: '500' }}>{subtotal.toLocaleString('vi-VN')} đ</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#e74c3c', fontSize: '14px' }}>
            <span>Giảm giá ({promoDetails ? Math.round(Number(promoDetails.discount_percent)) : 0}%):</span>
            <span style={{ fontWeight: '500' }}>-{discountAmount.toLocaleString('vi-VN')} đ</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-light)' }}>Phí giao hàng:</span>
            <span style={{ fontWeight: '500' }}>{shippingFee.toLocaleString('vi-VN')} đ</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px dashed #eaeaea', paddingTop: '20px', marginTop: '10px', fontWeight: 'bold', fontSize: '20px', color: 'var(--primary-green)' }}>
            <span>Tổng cộng:</span>
            <span>{totalAmount.toLocaleString('vi-VN')} đ</span>
          </div>

          <button onClick={handleCheckout} className="btn-filled-green" style={{ width: '100%', padding: '16px', marginTop: '30px', fontSize: '16px', borderRadius: '30px' }} disabled={cart.length === 0 || (!selectedAddress && !showAddressForm)}>
            Tiến Hành Đặt Hàng
          </button>
        </div>
      </div>

      {showQRModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '400px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '30px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <h3 style={{ color: 'var(--primary-green)', margin: '0 0 15px 0' }}>Chuyển khoản thanh toán</h3>
            <p style={{ margin: '0 0 20px 0', color: '#555', fontSize: '14px' }}>Vui lòng dùng ứng dụng ngân hàng để quét mã QR bên dưới.</p>
            
            <div style={{ border: '2px solid #eaeaea', borderRadius: '8px', padding: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
              <img 
                src={`https://img.vietqr.io/image/MB-825461818-compact2.png?amount=${totalAmount}&addInfo=THANHTOAN DH${createdOrderId}&accountName=TRUONG CHI THANH`} 
                alt="QR Code" 
                style={{ width: '250px', height: '250px', objectFit: 'contain' }} 
              />
            </div>

            <div style={{ textAlign: 'left', background: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
              <p style={{ margin: '0 0 8px 0' }}><strong>Ngân hàng:</strong> MB Bank</p>
              <p style={{ margin: '0 0 8px 0' }}><strong>Chủ tài khoản:</strong> TRUONG CHI THANH</p>
              <p style={{ margin: '0 0 8px 0' }}><strong>Số tiền cần chuyển:</strong> <span style={{ color: 'red', fontWeight: 'bold' }}>{totalAmount.toLocaleString('vi-VN')} đ</span></p>
              <p style={{ margin: 0 }}><strong>Nội dung chuyển khoản:</strong> <span style={{ fontWeight: 'bold' }}>THANHTOAN DH{createdOrderId}</span></p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleQRCancel} style={{ flex: 1, padding: '14px', fontSize: '14px', borderRadius: '8px', border: '1px solid #ccc', background: '#f9f9f9', color: '#555', cursor: 'pointer', fontWeight: 'bold' }}>
                Hủy / Đổi Phương Thức
              </button>
              <button onClick={handleQRModalClose} className="btn-filled-green" style={{ flex: 1, padding: '14px', fontSize: '14px', borderRadius: '8px' }}>
                Tôi Đã Chuyển Khoản
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
