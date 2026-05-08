import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createOrder, validateCoupon, getStripePublicKey } from '../services/api';
import { loadStripe } from '@stripe/stripe-js';
import { CardElement, Elements, useStripe, useElements } from '@stripe/react-stripe-js';

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [stripePromise, setStripePromise] = useState(null);
  const [formData, setFormData] = useState({
    shipping_address: '',
    payment_method: 'cod',
    coupon_code: '',
  });
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [stripeClientSecret, setStripeClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (cart.length === 0) {
      navigate('/cart');
      return;
    }
    setCartItems(cart);

    // Fetch Stripe public key and initialize Stripe
    const fetchStripeConfig = async () => {
      try {
        const publicKey = await getStripePublicKey();
        setStripePromise(loadStripe(publicKey));
      } catch (error) {
        console.error("Failed to load Stripe configuration:", error);
      }
    };
    fetchStripeConfig();
  }, [user, navigate]);

  const getSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotal = () => {
    return Math.max(0, getSubtotal() - couponDiscount);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyCoupon = async () => {
    if (!formData.coupon_code.trim()) return;

    setCouponError(''); // Clear previous coupon errors
    try {
      const result = await validateCoupon(formData.coupon_code, getSubtotal());
      setCouponDiscount(result.discount);
      setCouponError('');
    } catch (error) {
      setCouponDiscount(0);
      setCouponError(error.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setCouponError('');

    try {
      const orderData = {
        items: cartItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
        shipping_address: formData.shipping_address,
        payment_method: formData.payment_method,
        coupon_code: formData.coupon_code || undefined,
      };

      // If using card payment, the StripePaymentForm will handle the actual submission
      // and then call a callback to create the order.
      if (formData.payment_method !== 'card') {
        const result = await createOrder(orderData);
        localStorage.removeItem('cart');
        navigate(`/orders/${result.order.id}`);
      } else {
        // For card payments, we need to first create a PaymentIntent on the backend
        // and then confirm the payment on the frontend.
        // This part will be handled by the StripePaymentForm component.
        // We'll pass the orderData to it.
        // For now, we'll just set a client secret to simulate the flow.
        // In a real app, you'd call an API endpoint to create a PaymentIntent
        // and get its client_secret.
        console.log("Simulating Stripe PaymentIntent creation...");
        setStripeClientSecret('some_client_secret_from_backend'); // Replace with actual API call
      }

    } catch (error) {
      console.error('Order creation failed:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      {/* Wrap the form with Elements provider if Stripe is enabled */}
      {formData.payment_method === 'card' && stripePromise ? (
        <Elements stripe={stripePromise}>
          <CheckoutFormContent
            formData={formData}
            handleInputChange={handleInputChange}
            handleApplyCoupon={handleApplyCoupon}
            couponError={couponError}
            couponDiscount={couponDiscount}
            getSubtotal={getSubtotal}
            getTotal={getTotal}
            cartItems={cartItems}
            loading={loading}
            setLoading={setLoading}
            navigate={navigate}
            createOrder={createOrder}
            cartItemsForOrder={cartItems.map(item => ({ product_id: item.product_id, quantity: item.quantity }))}
            shippingAddress={formData.shipping_address}
            clientSecret={stripeClientSecret}
          />
        </Elements>
      ) : (
        <CheckoutFormContent
          formData={formData}
          handleInputChange={handleInputChange}
          handleApplyCoupon={handleApplyCoupon}
          couponError={couponError}
          couponDiscount={couponDiscount}
          getSubtotal={getSubtotal}
          getTotal={getTotal}
          cartItems={cartItems}
          loading={loading}
          setLoading={setLoading}
          navigate={navigate}
          createOrder={createOrder}
          cartItemsForOrder={cartItems.map(item => ({ product_id: item.product_id, quantity: item.quantity }))}
          shippingAddress={formData.shipping_address}
          onSubmit={handleSubmit} // Pass handleSubmit for non-card payments
        />
      )}
    </div>
  );
};

// Separate component for the form content to be wrapped by <Elements>
const CheckoutFormContent = ({
  formData,
  handleInputChange,
  handleApplyCoupon,
  couponError,
  couponDiscount,
  getSubtotal,
  getTotal,
  cartItems,
  loading,
  setLoading,
  navigate,
  createOrder,
  cartItemsForOrder,
  shippingAddress,
  clientSecret, // For Stripe
  onSubmit // For non-Stripe
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.payment_method === 'card') {
      if (!stripe || !elements) {
        // Stripe.js has not yet loaded.
        // Make sure to disable form submission until Stripe.js has loaded.
        setLoading(false);
        return;
      }

      // In a real application, you would create a PaymentIntent on your backend
      // and get a client_secret. For this example, we're simulating it.
      // You would typically have `clientSecret` passed down from the parent
      // `Checkout` component after an API call.
      if (!clientSecret) {
        alert('Payment processing error: Client secret not available.');
        setLoading(false);
        return;
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: 'Customer Name', // Replace with actual customer name
            address: {
              line1: shippingAddress, // Use shipping address for billing details
            },
          },
        },
      });

      if (error) {
        console.error('[Stripe error]', error);
        alert(error.message);
        setLoading(false);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        console.log('[PaymentIntent]', paymentIntent);
        // Payment succeeded, now create the order on your backend
        const orderData = {
          items: cartItemsForOrder,
          shipping_address: shippingAddress,
          payment_method: formData.payment_method,
          coupon_code: formData.coupon_code || undefined,
          payment_intent_id: paymentIntent.id, // Send payment intent ID to backend
        };
        try {
          const result = await createOrder(orderData);
          localStorage.removeItem('cart');
          navigate(`/orders/${result.order.id}`);
        } catch (orderError) {
          console.error('Order creation failed after successful payment:', orderError);
          alert('Payment succeeded, but order creation failed. Please contact support.');
        }
      }
    } else {
      // For non-card payments, use the onSubmit prop from the parent
      onSubmit(e);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Order Details */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Order Items</h2>
        <div className="space-y-4">
          {cartItems.map(item => (
            <div key={item.product_id} className="flex items-center border-b pb-4">
              <img
                src={item.image || '/placeholder-image.jpg'}
                alt={item.name}
                className="w-16 h-16 object-cover rounded mr-4"
              />
              <div className="flex-grow">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
              </div>
              <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Form */}
      <div className="space-y-6">
        {/* Shipping Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shipping Address
          </label>
          <textarea
            name="shipping_address"
            value={formData.shipping_address}
            onChange={handleInputChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Enter your full shipping address"
            required
          />
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <select
            name="payment_method"
            value={formData.payment_method}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="cod">Cash on Delivery</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="card">Credit/Debit Card</option>
          </select>
        </div>

        {/* Stripe Card Element */}
        {formData.payment_method === 'card' && (
          <div className="p-4 border border-gray-300 rounded-md bg-white">
            <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">
              Card Details
            </label>
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                  invalid: {
                    color: '#9e2146',
                  },
                },
              }}
              className="p-2 border border-gray-200 rounded-md"
            />
          </div>
        )}

        {/* Coupon Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Coupon Code (Optional)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="coupon_code"
              value={formData.coupon_code}
              onChange={handleInputChange}
              className="flex-grow px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Enter coupon code"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Apply
            </button>
          </div>
          {couponError && (
            <p className="text-red-600 text-sm mt-1">{couponError}</p>
          )}
          {couponDiscount > 0 && (
            <p className="text-green-600 text-sm mt-1">
              Coupon applied! Discount: ${couponDiscount.toFixed(2)}
            </p>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">Order Summary</h3>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${getSubtotal().toFixed(2)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount:</span>
                <span>-${couponDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping:</span>
              <span>Calculated at delivery</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Total:</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || (formData.payment_method === 'card' && (!stripe || !elements))}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Place Order'}
        </button>
      </div>
    </form>
  );
};

export default Checkout;