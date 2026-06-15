import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const INR = '\u20B9';

function Checkout() {
  const { cartItems, getCartTotal, getCartCount, splitPeople, splitEnabled, getSplitTotals } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [address, setAddress] = useState({ flat: '', building: '', street: '', city: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('');
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState({});
  const [finalTotal, setFinalTotal] = useState(0);

  const getItemPrice = (item) => item.deal ? item.dealPrice : item.price;
  const cartTotal = cartItems.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

  const validate = () => {
    const errs = {};
    if (!address.flat?.trim()) errs.flat = 'Required';
    if (!address.building?.trim()) errs.building = 'Required';
    if (!address.street?.trim()) errs.street = 'Required';
    if (!address.city?.trim()) errs.city = 'Required';
    if (!address.pincode?.trim() || address.pincode.length < 6) errs.pincode = '6-digit pincode required';
    if (!paymentMethod) errs.payment = 'Select a payment method';
    if (paymentMethod === 'upi' && !upiId.trim()) errs.upi = 'Enter your UPI ID';
    if (paymentMethod === 'upi' && upiId.trim() && !upiId.includes('@')) errs.upi = 'Enter a valid UPI ID (e.g., name@upi)';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;

    setPlacing(true);

    // Save items before clearing
    const itemsToRecord = [...cartItems];
    const userPhone = user?.phone;
    const splitData = splitEnabled && splitPeople.length > 1 ? { people: splitPeople, totals: getSplitTotals() } : null;

    for (const item of itemsToRecord) {
      for (let i = 0; i < item.quantity; i++) {
        try {
          await fetch(`${API_BASE}/api/orders/record`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              phone: userPhone,
              productId: item.id,
              productName: item.name,
              price: item.deal ? item.dealPrice : item.price,
              split: splitData,
            }),
          });
        } catch (err) {
          console.log('Could not record order:', err);
        }
      }
    }

    setFinalTotal(cartTotal);
    localStorage.removeItem('freshcart-items');
    setPlacing(false);
    setPlaced(true);
  };

  if (placed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl"></span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-500 mb-1">Delivering in 10-30 minutes</p>
          <p className="text-sm text-gray-400 mb-1">To: {address.flat}, {address.building}, {address.street}, {address.city} - {address.pincode}</p>
          <p className="text-sm text-gray-400 mb-1">Payment: {paymentMethod === 'cod' ? 'Cash on Delivery' : `UPI (${upiId})`}</p>
          <p className="text-lg font-bold text-amazon-orange mt-3 mb-6">Total: {INR}{finalTotal}</p>
          <button
            onClick={() => { window.location.href = '/'; }}
            className="bg-amazon-orange hover:bg-amazon-orange-hover text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <button onClick={() => navigate('/')} className="mt-4 bg-amazon-orange text-white font-bold py-2 px-6 rounded-lg">
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      {/* Delivery Address — Required */}
      <div className="bg-white rounded-lg shadow-md p-5 mb-4">
        <h2 className="font-bold text-gray-900 mb-3">Delivery Address <span className="text-red-500">*</span></h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Flat / House No. <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={address.flat || ''}
              onChange={(e) => { setAddress({ ...address, flat: e.target.value }); setErrors(prev => ({ ...prev, flat: '' })); }}
              placeholder="e.g., Flat 302"
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.flat ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.flat && <p className="text-red-500 text-xs mt-1">{errors.flat}</p>}
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Building / Apartment <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={address.building || ''}
              onChange={(e) => { setAddress({ ...address, building: e.target.value }); setErrors(prev => ({ ...prev, building: '' })); }}
              placeholder="e.g., Green Park Apartments"
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.building ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.building && <p className="text-red-500 text-xs mt-1">{errors.building}</p>}
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Street / Road <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={address.street || ''}
              onChange={(e) => { setAddress({ ...address, street: e.target.value }); setErrors(prev => ({ ...prev, street: '' })); }}
              placeholder="e.g., MG Road"
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.street ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">City <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={address.city || ''}
                onChange={(e) => { setAddress({ ...address, city: e.target.value }); setErrors(prev => ({ ...prev, city: '' })); }}
                placeholder="e.g., Mumbai"
                className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Pincode <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={address.pincode || ''}
                onChange={(e) => { setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }); setErrors(prev => ({ ...prev, pincode: '' })); }}
                placeholder="e.g., 400001"
                maxLength={6}
                className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.pincode ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
            </div>
          </div>
        </div>
        <p className="text-xs text-green-600 mt-3"> Delivery in 10-30 minutes</p>
      </div>

      {/* Payment Method — Required */}
      <div className="bg-white rounded-lg shadow-md p-5 mb-4">
        <h2 className="font-bold text-gray-900 mb-3">Payment Method <span className="text-red-500">*</span></h2>
        
        <div className="space-y-3">
          {/* COD */}
          <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-amazon-orange bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <input
              type="radio"
              name="payment"
              value="cod"
              checked={paymentMethod === 'cod'}
              onChange={() => { setPaymentMethod('cod'); setErrors(prev => ({ ...prev, payment: '' })); }}
              className="w-4 h-4 text-amazon-orange"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900 text-sm"> Cash on Delivery</p>
              <p className="text-xs text-gray-500">Pay when your order arrives</p>
            </div>
          </label>

          {/* UPI */}
          <label className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${paymentMethod === 'upi' ? 'border-amazon-orange bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <input
              type="radio"
              name="payment"
              value="upi"
              checked={paymentMethod === 'upi'}
              onChange={() => { setPaymentMethod('upi'); setErrors(prev => ({ ...prev, payment: '' })); }}
              className="w-4 h-4 text-amazon-orange mt-1"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900 text-sm"> UPI</p>
              <p className="text-xs text-gray-500 mb-2">Pay via GPay, PhonePe, Paytm, etc.</p>
              {paymentMethod === 'upi' && (
                <div>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => { setUpiId(e.target.value); setErrors(prev => ({ ...prev, upi: '' })); }}
                    placeholder="yourname@upi"
                    className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amazon-orange ${errors.upi ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {errors.upi && <p className="text-red-500 text-xs mt-1">{errors.upi}</p>}
                </div>
              )}
            </div>
          </label>
        </div>
        {errors.payment && <p className="text-red-500 text-xs mt-2">{errors.payment}</p>}
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-lg shadow-md p-5 mb-4">
        <h2 className="font-bold text-gray-900 mb-3">Items ({getCartCount()})</h2>
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <img src={item.image} alt={item.name} className="w-12 h-12 rounded object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-bold">{INR}{getItemPrice(item) * item.quantity}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-lg shadow-md p-5 mb-4">
        <h2 className="font-bold text-gray-900 mb-3">Order Summary</h2>
        <div className="space-y-2 mb-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Items total:</span>
            <span>{INR}{cartTotal}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Delivery:</span>
            <span className="text-green-600 font-medium">{cartTotal >= 199 ? 'FREE' : `${INR}30`}</span>
          </div>
          {cartTotal >= 499 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-700">Bulk discount (10%):</span>
              <span className="text-green-700 font-medium">-{INR}{Math.round(cartTotal * 0.1)}</span>
            </div>
          )}
        </div>
        <div className="flex justify-between font-bold text-lg border-t pt-3">
          <span>Total:</span>
          <span className="text-amazon-orange">{INR}{cartTotal >= 499 ? Math.round(cartTotal * 0.9) : cartTotal + (cartTotal < 199 ? 30 : 0)}</span>
        </div>
      </div>

      {/* Split Summary */}
      {splitEnabled && splitPeople.length > 1 && (
        <div className="bg-white rounded-lg shadow-md p-5 mb-4">
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span></span> Split Summary
          </h2>
          <div className="space-y-2">
            {Object.entries(getSplitTotals()).map(([person, amount]) => (
              <div key={person} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <span className="text-sm font-medium text-gray-700">{person}</span>
                <span className="text-sm font-bold text-amazon-orange">{INR}{amount.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Place Order */}
      <button
        onClick={handlePlaceOrder}
        disabled={placing}
        className="w-full bg-amazon-orange hover:bg-amazon-orange-hover text-white font-bold py-4 rounded-lg text-lg transition-colors disabled:opacity-50"
      >
        {placing ? 'Placing Order...' : `Place Order — ${INR}${cartTotal >= 499 ? Math.round(cartTotal * 0.9) : cartTotal + (cartTotal < 199 ? 30 : 0)}`}
      </button>
    </div>
  );
}

export default Checkout;
