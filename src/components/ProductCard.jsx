import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from './StarRating';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function ProductCard({ product }) {
  const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const [friendRec, setFriendRec] = useState(null);
  const [showNutrition, setShowNutrition] = useState(false);

  const cartItem = cartItems.find((item) => item.id === product.id);
  const inCart = !!cartItem;

  useEffect(() => {
    if (user) {
      fetch(`${API_BASE}/api/friends/recommendations/${user.phone}`)
        .then(r => r.json())
        .then(data => {
          const rec = (data.recommendations || []).find(r => r.productId === product.id);
          if (rec) setFriendRec(rec);
        })
        .catch(() => {});
    }
  }, [user, product.id]);

  const handleAddToCart = () => addToCart(product, 1);
  const handleIncrease = () => addToCart(product, 1);
  const handleDecrease = () => {
    if (cartItem) {
      if (cartItem.quantity <= 1) removeFromCart(product.id);
      else updateQuantity(product.id, cartItem.quantity - 1);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded hover:shadow-md transition-all duration-150 flex flex-col relative group">
      {product.deal && (
        <div className="absolute top-0 left-0 z-10 bg-red-700 text-white text-xs font-medium px-2 py-0.5 rounded-br">
          {Math.round(((product.price - product.dealPrice) / product.price) * 100)}% off
        </div>
      )}
      <Link to={`/product/${product.id}`} className="block p-4 pb-2">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-36 object-cover rounded mb-3 group-hover:scale-[1.02] transition-transform"
        />
      </Link>
      <div className="px-4 pb-4 flex flex-col flex-1">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-sm text-gray-800 line-clamp-2 hover:text-amazon-orange cursor-pointer leading-tight">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1">
          <StarRating rating={product.rating} />
        </div>
        <div className="mt-2">
          {product.deal ? (
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-gray-900">{'\u20B9'}{product.dealPrice}</span>
                <span className="text-sm text-gray-500 line-through">{'\u20B9'}{product.price}</span>
              </div>
              <p className="text-xs text-red-700">Deal price</p>
            </div>
          ) : (
            <p className="text-lg font-bold text-gray-900">{'\u20B9'}{product.price}</p>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">Get it in <span className="text-gray-700 font-medium">{product.deliveryTime || '15 min'}</span></p>
        {product.protein > 0 && (
          <button
            onClick={(e) => { e.preventDefault(); setShowNutrition(!showNutrition); }}
            className="text-xs text-amazon-teal hover:underline mt-1 text-left"
          >
            {showNutrition ? 'Hide nutrition' : 'View nutrition info'}
          </button>
        )}
        {showNutrition && product.protein > 0 && (
          <div className="mt-1.5 bg-gray-50 border border-gray-200 rounded p-2 text-xs">
            <div className="grid grid-cols-2 gap-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Protein</span>
                <span className="font-medium text-gray-800">{product.protein}g</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Calories</span>
                <span className="font-medium text-gray-800">{product.calories}</span>
              </div>
            </div>
            <p className="text-gray-400 mt-1 text-xs">Per {product.servingSize}</p>
          </div>
        )}
        {friendRec && (
          <div className="mt-2 bg-blue-50 border border-blue-100 rounded p-2">
            <p className="text-xs text-gray-700">
              <span className="font-medium text-amazon-teal">{friendRec.friendName}</span> bought this {friendRec.orderCount}x
            </p>
            {friendRec.comment && (
              <p className="text-xs text-gray-500 italic mt-0.5">"{friendRec.comment}"</p>
            )}
          </div>
        )}
        <div className="mt-auto pt-3">
          {inCart ? (
            <div className="flex items-center justify-between border border-amazon-teal rounded overflow-hidden">
              <button onClick={handleDecrease} className="px-3 py-1.5 text-amazon-teal font-bold hover:bg-gray-50 text-lg leading-none">-</button>
              <span className="text-sm font-medium text-gray-900 px-2">{cartItem.quantity}</span>
              <button onClick={handleIncrease} className="px-3 py-1.5 text-amazon-teal font-bold hover:bg-gray-50 text-lg leading-none">+</button>
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              className="w-full bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 font-medium py-2 px-3 rounded-full text-sm border border-[#FCD200] shadow-sm transition-colors"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
