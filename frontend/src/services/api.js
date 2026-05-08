import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for data unwrapping and global error handling
api.interceptors.response.use(
  (response) => {
    // Standardize data extraction: check for nested 'data' property
    return response.data?.data !== undefined ? response.data.data : response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    // Enrich error object with server-side validation messages
    if (error.response?.data) {
      error.validationErrors = error.response.data.errors || null;
      error.serverMessage = error.response.data.message || error.message;
    }
    return Promise.reject(error);
  }
);

// Authentication
export const login = async (credentials) => {
  return api.post('/login', credentials);
};

export const register = async (userData) => {
  return api.post('/register', userData);
};

export const logout = async () => {
  return api.post('/logout');
};

export const getProfile = async () => {
  return api.get('/profile');
};

export const updateProfile = async (userData) => {
  return api.put('/profile', userData);
};

export const changePassword = async (passwordData) => {
  return api.post('/change-password', passwordData);
};

export const forgotPassword = async (email) => {
  return api.post('/forgot-password', { email });
};

// Products
export const getProducts = async (params = {}) => {
  return api.get('/products', { params });
};

export const getProduct = async (id) => {
  return api.get(`/products/${id}`);
};

export const validateCoupon = async (code) => {
  return api.post('/coupons/validate', { code });
};

export const createProduct = async (productData) => {
  // Ensure multipart/form-data for image uploads
  const config = productData instanceof FormData 
    ? { headers: { 'Content-Type': 'multipart/form-data' } } 
    : {};
    
  return api.post('/products', productData, config);
};

export const updateProduct = async (id, productData) => {
  // Laravel Workaround: If productData is FormData (contains files), 
  // PHP cannot parse PUT requests. Use POST with _method spoofing.
  if (productData instanceof FormData) {
    productData.append('_method', 'PUT');
    return api.post(`/products/${id}`, productData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
  return api.put(`/products/${id}`, productData);
};

export const deleteProduct = async (id) => {
  return api.delete(`/products/${id}`);
};

// Categories
export const getCategories = async () => {
  return api.get('/categories');
};

export const getCategory = async (id) => {
  return api.get(`/categories/${id}`);
};

export const createCategory = async (categoryData) => {
  const config = categoryData instanceof FormData 
    ? { headers: { 'Content-Type': 'multipart/form-data' } } 
    : {};
  return api.post('/categories', categoryData, config);
};

export const updateCategory = async (id, categoryData) => {
  if (categoryData instanceof FormData) {
    categoryData.append('_method', 'PUT');
    return api.post(`/categories/${id}`, categoryData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
  return api.put(`/categories/${id}`, categoryData);
};

export const deleteCategory = async (id) => {
  return api.delete(`/categories/${id}`);
};

// Vendors
export const getVendors = async () => {
  return api.get('/vendors');
};

export const getVendor = async (id) => {
  return api.get(`/vendors/${id}`);
};

export const createVendor = async (vendorData) => {
  return api.post('/vendors', vendorData);
};

export const updateVendor = async (id, vendorData) => {
  return api.put(`/vendors/${id}`, vendorData);
};

export const getVendorDashboard = async () => {
  return api.get('/vendor/dashboard');
};

export const getVendorOrders = async (params = {}) => {
  return api.get('/vendor/orders', { params });
};

export const updateOrderStatus = async (orderId, status) => {
  return api.put(`/vendor/orders/${orderId}/status`, { status });
};

export const getVendorSalesReport = async (params = {}) => {
  return api.get('/vendor/reports/sales', { params });
};

// Orders
export const getOrders = async () => {
  return api.get('/orders');
};

export const getOrder = async (id) => {
  return api.get(`/orders/${id}`);
};

export const createOrder = async (orderData) => {
  return api.post('/orders', orderData);
};

export const updateOrder = async (id, orderData) => {
  return api.put(`/orders/${id}`, orderData);
};

export const cancelOrder = async (id) => {
  return api.post(`/orders/${id}/cancel`);
};

// Payments (Bakong/KHQR)
export const generateBakongQR = async (orderId) => {
  return api.post(`/orders/${orderId}/bakong-qr`);
};

export const checkPaymentStatus = async (orderId) => {
  return api.get(`/orders/${orderId}/payment-status`);
};

export const getStripePublicKey = async () => {
  return api.get('/stripe/public-key');
};

// Reviews
export const getProductReviews = async (productId) => {
  return api.get('/reviews', { params: { product_id: productId } });
};

export const createReview = async (reviewData) => {
  return api.post('/reviews', reviewData);
};

export const updateReview = async (id, reviewData) => {
  return api.put(`/reviews/${id}`, reviewData);
};

export const deleteReview = async (id) => {
  return api.delete(`/reviews/${id}`);
};

// Wishlist
export const getWishlist = async () => {
  return api.get('/wishlist');
};

export const addToWishlist = async (productId) => {
  return api.post('/wishlist', { product_id: productId });
};

export const removeFromWishlist = async (productId) => {
  return api.delete(`/wishlist/${productId}`);
};

// Admin functions
export const getAdminDashboard = async () => {
  return api.get('/admin/dashboard');
};

export const getAdminVendors = async (params = {}) => {
  return api.get('/admin/vendors', { params });
};

export const approveVendor = async (id) => {
  return api.post(`/admin/vendors/${id}/approve`);
};

export const suspendVendor = async (id) => {
  return api.post(`/admin/vendors/${id}/suspend`);
};

export const getAdminCustomers = async (params = {}) => {
  return api.get('/admin/customers', { params });
};

export const getAdminProducts = async (params = {}) => {
  return api.get('/admin/products', { params });
};

export const getAdminCommissionRules = async () => {
  return api.get('/admin/commission-rules');
};

export const setAdminCommissionRules = async (commissionData) => {
  return api.post('/admin/commission-rules', commissionData);
};

export const approveProduct = async (id) => {
  return api.post(`/admin/products/${id}/approve`);
};

export const suspendProduct = async (id) => {
  return api.post(`/admin/products/${id}/suspend`);
};

export const getSalesReport = async (params = {}) => {
  return api.get('/admin/reports/sales', { params });
};

export const getRevenueReport = async (params = {}) => {
  return api.get('/admin/reports/revenue', { params });
};