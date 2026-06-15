import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import allProducts from '../data/allCategoryProducts.json';
import StarRating from '../components/StarRating';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const INR = '\u20B9';

function AllCategoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState('detail'); // detail, checkout, placed
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState({ flat: '', building: '', street: '', city: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('');
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState({});

  const product = allProducts.find(p => p.id === parseInt(id));

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
        <button onClick={() => navigate('/all-categories')} className="mt-4 bg-blue-600 text-white font-bold py-2 px-6 rounded-md">
          Back to All Categories
        </button>
      </div>
    );
  }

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

    try {
      await fetch(`${API_BASE}/api/orders/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user?.phone || 'guest', productId: product.id, productName: product.name }),
      });
    } catch (err) {}

    const history = JSON.parse(localStorage.getItem('freshcart-allcategory-purchases') || '[]');
    history.push({ id: product.id, name: product.name, category: product.category, description: product.description, purchasedAt: Date.now() });
    localStorage.setItem('freshcart-allcategory-purchases', JSON.stringify(history));

    setPlacing(false);
    setStep('placed');
  };

  // Order Placed
  if (step === 'placed') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl"></span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h1>
          <p className="text-gray-500 mb-1">Standard delivery: 2-3 days</p>
          <p className="text-sm text-gray-400 mb-1">{product.name}</p>
          <p className="text-sm text-gray-400 mb-1">To: {address.flat}, {address.building}, {address.street}, {address.city} - {address.pincode}</p>
          <p className="text-sm text-gray-400 mb-1">Payment: {paymentMethod === 'cod' ? 'Cash on Delivery' : `UPI (${upiId})`}</p>
          <p className="text-lg font-bold text-blue-600 mt-3 mb-6">Total: {INR}{product.price.toLocaleString()}</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate('/')} className="bg-amazon-orange hover:bg-amazon-orange-hover text-white font-bold py-3 rounded-lg">
              Go to Amazon Now →
            </button>
            <button onClick={() => navigate('/all-categories')} className="border border-blue-600 text-blue-600 font-bold py-3 rounded-lg hover:bg-blue-50">
              ← Back to All Categories
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-4">Tip: Search for accessories on Amazon Now for 10-min delivery!</p>
        </div>
      </div>
    );
  }

  // Checkout
  if (step === 'checkout') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => setStep('detail')} className="text-blue-600 hover:underline text-sm mb-6 block">← Back to product</button>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

        {/* Product Summary */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-4">
          <div className="flex items-center gap-4">
            <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover" />
            <div>
              <p className="font-medium text-gray-900">{product.name}</p>
              <p className="text-xl font-bold text-gray-900">{INR}{product.price.toLocaleString()}</p>
              <p className="text-xs text-blue-600">Standard delivery: 2-3 days</p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-4">
          <h2 className="font-bold text-gray-900 mb-3">Delivery Address <span className="text-red-500">*</span></h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Flat / House No. *</label>
              <input type="text" value={address.flat} onChange={(e) => { setAddress({ ...address, flat: e.target.value }); setErrors(p => ({ ...p, flat: '' })); }} placeholder="e.g., Flat 302" className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.flat ? 'border-red-500' : 'border-gray-300'}`} />
              {errors.flat && <p className="text-red-500 text-xs mt-1">{errors.flat}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Building / Apartment *</label>
              <input type="text" value={address.building} onChange={(e) => { setAddress({ ...address, building: e.target.value }); setErrors(p => ({ ...p, building: '' })); }} placeholder="e.g., Green Park Apartments" className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.building ? 'border-red-500' : 'border-gray-300'}`} />
              {errors.building && <p className="text-red-500 text-xs mt-1">{errors.building}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Street / Road *</label>
              <input type="text" value={address.street} onChange={(e) => { setAddress({ ...address, street: e.target.value }); setErrors(p => ({ ...p, street: '' })); }} placeholder="e.g., MG Road" className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.street ? 'border-red-500' : 'border-gray-300'}`} />
              {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">City *</label>
                <input type="text" value={address.city} onChange={(e) => { setAddress({ ...address, city: e.target.value }); setErrors(p => ({ ...p, city: '' })); }} placeholder="e.g., Mumbai" className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.city ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Pincode *</label>
                <input type="text" value={address.pincode} onChange={(e) => { setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }); setErrors(p => ({ ...p, pincode: '' })); }} placeholder="400001" maxLength={6} className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.pincode ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-4">
          <h2 className="font-bold text-gray-900 mb-3">Payment Method <span className="text-red-500">*</span></h2>
          <div className="space-y-3">
            <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer ${paymentMethod === 'cod' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}>
              <input type="radio" name="pay" value="cod" checked={paymentMethod === 'cod'} onChange={() => { setPaymentMethod('cod'); setErrors(p => ({ ...p, payment: '' })); }} className="w-4 h-4" />
              <div>
                <p className="font-medium text-gray-900 text-sm"> Cash on Delivery</p>
                <p className="text-xs text-gray-500">Pay when your order arrives</p>
              </div>
            </label>
            <label className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer ${paymentMethod === 'upi' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}>
              <input type="radio" name="pay" value="upi" checked={paymentMethod === 'upi'} onChange={() => { setPaymentMethod('upi'); setErrors(p => ({ ...p, payment: '' })); }} className="w-4 h-4 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-gray-900 text-sm"> UPI</p>
                <p className="text-xs text-gray-500 mb-2">GPay, PhonePe, Paytm</p>
                {paymentMethod === 'upi' && (
                  <div>
                    <input type="text" value={upiId} onChange={(e) => { setUpiId(e.target.value); setErrors(p => ({ ...p, upi: '' })); }} placeholder="yourname@upi" className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.upi ? 'border-red-500' : 'border-gray-300'}`} />
                    {errors.upi && <p className="text-red-500 text-xs mt-1">{errors.upi}</p>}
                  </div>
                )}
              </div>
            </label>
          </div>
          {errors.payment && <p className="text-red-500 text-xs mt-2">{errors.payment}</p>}
        </div>

        {/* Total + Place Order */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span className="text-blue-600">{INR}{product.price.toLocaleString()}</span>
          </div>
        </div>

        <button onClick={handlePlaceOrder} disabled={placing} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg text-lg disabled:opacity-50">
          {placing ? 'Placing Order...' : `Place Order — ${INR}${product.price.toLocaleString()}`}
        </button>
      </div>
    );
  }

  // Product Detail
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/all-categories')} className="text-blue-600 hover:underline text-sm mb-6 block">
        ← Back to All Categories
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-lg p-6 shadow-md">
        <div className="flex items-center justify-center bg-gray-50 rounded-lg p-8">
          <img src={product.image} alt={product.name} className="max-w-full max-h-80 object-contain rounded-lg" />
        </div>

        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
          <StarRating rating={product.rating} size="lg" />

          <div className="border-t border-b py-4 my-4">
            <p className="text-3xl font-bold text-gray-900">{INR}{product.price.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-1">Inclusive of all taxes</p>
            <p className="text-sm text-blue-600 mt-1">Standard delivery: 2-3 days</p>
          </div>

          <p className="text-gray-700 mb-4 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium text-gray-700">Category:</span>
            <span className="px-3 py-1 bg-blue-50 rounded-full text-sm text-blue-700">{product.category}</span>
          </div>

          <p className="text-green-700 font-medium mb-6"> In Stock</p>

          <button
            onClick={() => setStep('checkout')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors"
          >
            Buy Now — {INR}{product.price.toLocaleString()}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AllCategoryDetail;
