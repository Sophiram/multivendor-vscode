import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  ShoppingCart,
  Truck,
  Shield,
  Store,
  Plus,
  Minus,
  X as XIcon,
  ArrowRight
} from 'lucide-react';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(cart);
  }, []);

  const updateCart = (items) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));
  };

  const removeFromCart = (productId) => {
    const updatedCart = cartItems.filter(item => item.product_id !== productId);
    updateCart(updatedCart);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const updatedCart = cartItems.map(item =>
      item.product_id === productId ? { ...item, quantity } : item
    );
    updateCart(updatedCart);
  };

  // Group items by vendor for split checkout
  const groupItemsByVendor = () => {
    const grouped = {};
    cartItems.forEach(item => {
      const vendorId = item.vendor_id || 'unknown';
      const vendorName = item.vendor_name || 'Unknown Vendor';

      if (!grouped[vendorId]) {
        grouped[vendorId] = {
          vendorName,
          items: [],
          subtotal: 0,
          shipping: 0, // This would come from API in real implementation
        };
      }

      grouped[vendorId].items.push(item);
      grouped[vendorId].subtotal += item.price * item.quantity;
    });

    return Object.values(grouped);
  };

  const vendorGroups = groupItemsByVendor();

  const getTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="h-12 w-12 text-slate-400" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Your cart is empty</h1>
          <p className="text-slate-600 mb-8">Add some amazing products to get started!</p>
          <Link
            to="/products"
            className="inline-flex items-center space-x-2 bg-primary-600 text-white px-8 py-4 rounded-2xl hover:bg-primary-700 transition-colors font-medium"
          >
            <span>Browse Products</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Shopping Cart</h1>
            <p className="text-slate-600">{cartItems.length} items in your cart</p>
          </div>
          <Link
            to="/products"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Continue Shopping →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items - Split by Vendor */}
          <div className="lg:col-span-2 space-y-6">
            {vendorGroups.map((vendorGroup, vendorIndex) => (
              <div key={vendorIndex} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {/* Vendor Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Store className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 flex items-center space-x-2">
                        <span>Shipping from {vendorGroup.vendorName}</span>
                        <Shield className="h-4 w-4 text-green-600" />
                        <span className="text-xs text-green-700 font-medium">Verified Seller</span>
                      </h3>
                      <p className="text-sm text-slate-600">Estimated delivery: 3-5 business days</p>
                    </div>
                  </div>
                </div>

                {/* Vendor Items */}
                <div className="divide-y divide-slate-100">
                  {vendorGroup.items.map(item => (
                    <div key={item.product_id} className="p-6">
                      <div className="flex items-center space-x-4">
                        {/* Product Image */}
                        <div className="relative">
                          <img
                            src={item.image || '/placeholder-image.jpg'}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-xl"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900 mb-1">{item.name}</h4>
                          <p className="text-sm text-slate-600 mb-2">${item.price} each</p>

                          {/* Quantity Controls */}
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center border border-slate-300 rounded-xl">
                              <button
                                onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                                className="p-2 hover:bg-slate-50 rounded-l-xl transition-colors"
                              >
                                <Minus className="h-4 w-4 text-slate-600" />
                              </button>
                              <span className="px-4 py-2 text-slate-900 font-medium min-w-[3rem] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                className="p-2 hover:bg-slate-50 rounded-r-xl transition-colors"
                              >
                                <Plus className="h-4 w-4 text-slate-600" />
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.product_id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            >
                              <XIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Item Total */}
                        <div className="text-right">
                          <p className="text-lg font-bold text-slate-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vendor Subtotal */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Truck className="h-5 w-5 text-slate-600" />
                      <span className="text-sm text-slate-700">Shipping from this seller</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">Subtotal: ${vendorGroup.subtotal.toFixed(2)}</p>
                      <p className="text-sm text-slate-600">Shipping: Calculated at checkout</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>${getTotal().toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Taxes</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 mb-6">
                <div className="flex justify-between text-xl font-bold text-slate-900">
                  <span>Total</span>
                  <span>${getTotal().toFixed(2)}</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  Including all applicable taxes
                </p>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-primary-600 text-white py-4 px-6 rounded-2xl hover:bg-primary-700 transition-colors font-medium flex items-center justify-center space-x-2 mb-4"
              >
                <span>{user ? 'Proceed to Checkout' : 'Login to Checkout'}</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              {!user && (
                <p className="text-sm text-slate-600 text-center">
                  Please login to complete your purchase
                </p>
              )}

              {/* Security Badge */}
              <div className="flex items-center justify-center space-x-2 mt-6 pt-4 border-t border-slate-200">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="text-sm text-slate-600">Secure checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;