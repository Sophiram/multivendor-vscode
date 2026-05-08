import React, { useEffect, useState } from 'react';
import { 
  getVendorDashboard, 
  getVendorOrders, 
  updateOrderStatus, 
  getVendorSalesReport,
  getProducts,
  getCategories,
  deleteProduct 
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  BarChart3,
  Package,
  DollarSign,
  Eye,
  TrendingUp,
  TrendingDown,
  Sidebar,
  Store,
  Settings,
  Upload,
  CheckCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [vendorOrders, setVendorOrders] = useState([]);
  const [vendorReport, setVendorReport] = useState(null);
  const [vendorProducts, setVendorProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashboardData, ordersData, reportData, productsData, categoriesData] = await Promise.all([
          getVendorDashboard(),
          getVendorOrders(),
          getVendorSalesReport(),
          getProducts({ vendor_id: user.id }),
          getCategories()
        ]);
        setDashboard(dashboardData);
        setVendorOrders(ordersData.data?.data || []);
        setVendorReport(reportData.data || reportData);
        setVendorProducts(productsData.data || productsData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'vendor') {
      fetchDashboard();
    }
  }, [user]);

  if (!user || user.role !== 'vendor') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sidebar className="h-8 w-8 text-slate-400" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-slate-600">Vendor account required to access this dashboard.</p>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => {
    const colorClasses = {
      primary: 'bg-primary-50 text-primary-700 border-primary-200',
      green: 'bg-green-50 text-green-700 border-green-200',
      blue: 'bg-blue-50 text-blue-700 border-blue-200',
      purple: 'bg-purple-50 text-purple-700 border-purple-200',
    };

    return (
      <div className={`bg-white p-6 rounded-2xl border ${colorClasses[color]} relative overflow-hidden`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
            {trend && (
              <div className={`flex items-center space-x-1 mt-2 text-sm ${
                trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span>{trendValue}% from last month</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl ${colorClasses[color].replace('border-', 'bg-')}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>

        {/* Sparkline placeholder */}
        <div className="absolute bottom-0 left-0 right-0 h-12 opacity-10">
          <svg viewBox="0 0 100 20" className="w-full h-full">
            <path
              d="M0,15 Q10,10 20,12 T40,8 T60,14 T80,6 T100,10"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      </div>
    );
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'shipped':
        return <Package className="h-4 w-4 text-blue-600" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {status}
      </span>
    );
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      // Refresh orders
      const ordersData = await getVendorOrders();
      setVendorOrders(ordersData.data?.data || []);
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        setVendorProducts(prev => prev.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex">
        {/* Sidebar Skeleton */}
        <div className="w-64 bg-white border-r border-slate-200 p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-200 rounded"></div>
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 p-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
              ))}
            </div>
            <div className="h-96 bg-slate-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Fixed Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 fixed h-full">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
              <Store className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Vendor Dashboard</h2>
              <p className="text-sm text-slate-500">Manage your store</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'orders', label: 'Orders', icon: Package },
              { id: 'products', label: 'Products', icon: Package },
              { id: 'settings', label: 'Store Settings', icon: Settings },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-left transition-colors ${
                  activeTab === item.id
                    ? 'bg-primary-50 text-primary-700 border border-primary-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'orders' && 'Order Management'}
              {activeTab === 'products' && 'Product Management'}
              {activeTab === 'settings' && 'Store Settings'}
            </h1>
            <p className="text-slate-600">
              Welcome back, {user.name}! Here's what's happening with your store.
            </p>
          </div>

          {activeTab === 'overview' && (
            <>
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                  title="Total Sales"
                  value={`$${dashboard?.stats?.total_revenue || 0}`}
                  icon={DollarSign}
                  trend="up"
                  trendValue="12.5"
                  color="green"
                />
                <StatCard
                  title="Active Orders"
                  value={dashboard?.stats?.active_orders || 0}
                  icon={Package}
                  trend="up"
                  trendValue="8.2"
                  color="blue"
                />
                <StatCard
                  title="Store Views"
                  value={dashboard?.stats?.store_views || 0}
                  icon={Eye}
                  trend="down"
                  trendValue="3.1"
                  color="purple"
                />
                <StatCard
                  title="Pending Payouts"
                  value={`$${dashboard?.stats?.pending_payouts || 0}`}
                  icon={DollarSign}
                  trend="up"
                  trendValue="15.3"
                  color="primary"
                />
              </div>

              {/* Vendor Sales Report */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <p className="text-sm font-medium text-slate-500 mb-2">Revenue This Month</p>
                  <p className="text-3xl font-bold text-slate-900">${vendorReport?.total_sales ?? 0}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <p className="text-sm font-medium text-slate-500 mb-2">Orders This Month</p>
                  <p className="text-3xl font-bold text-slate-900">{vendorReport?.total_orders ?? 0}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <p className="text-sm font-medium text-slate-500 mb-2">Top Product</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {vendorReport?.top_products?.[0]?.product?.name || 'No sales yet'}
                  </p>
                </div>
              </div>

              {/* Recent Orders Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                  <h2 className="text-xl font-semibold text-slate-900">Recent Orders</h2>
                  <p className="text-slate-600">Latest orders from your customers</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Order ID
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Total
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {vendorOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            #{order.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            {order.user?.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(order.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            ${order.total_amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            <button className="text-slate-400 hover:text-slate-600">
                              <MoreHorizontal className="h-5 w-5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {vendorOrders.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No orders yet</h3>
                    <p className="text-slate-600">Your recent orders will appear here</p>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Store Settings</h2>

              <div className="space-y-8">
                {/* Store Branding */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Store Branding</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Store Banner
                      </label>
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
                        <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-slate-600">Upload banner image</p>
                        <p className="text-sm text-slate-500">PNG, JPG up to 2MB</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Store Logo
                      </label>
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
                        <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-slate-600">Upload logo</p>
                        <p className="text-sm text-slate-500">PNG, JPG up to 1MB</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Store Information */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Store Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Store Name
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Your Store Name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Store Description
                      </label>
                      <textarea
                        rows={3}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Describe your store..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
                <button
                  onClick={() => {
                    getVendorOrders().then(data => setVendorOrders(data.data?.data || []));
                  }}
                  className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Order ID
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Products
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Total
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {vendorOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            #{order.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            {order.user?.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-900">
                            <div className="max-w-xs truncate">
                              {order.orderItems?.map(item => item.product?.name).join(', ')}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            ${order.total_amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(order.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                              disabled={updatingOrder === order.id}
                              className="border border-slate-300 rounded px-2 py-1 text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            {updatingOrder === order.id && (
                              <RefreshCw className="h-4 w-4 animate-spin ml-2 inline" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {vendorOrders.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No orders yet</h3>
                    <p className="text-slate-600">Orders containing your products will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">My Products</h2>
                <button 
                  className="bg-primary-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-primary-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span>Add New Product</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Product</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Category</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Price</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Stock</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {vendorProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <img 
                                src={product.images?.[0] || '/placeholder-image.jpg'} 
                                className="w-10 h-10 rounded-lg object-cover"
                                alt="" 
                              />
                              <span className="font-medium text-slate-900">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {product.category?.name || 'Uncategorized'}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                            ${product.price}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {product.stock} units
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {product.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end space-x-2">
                              <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                                <Edit className="h-5 w-5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {vendorProducts.length === 0 && (
                  <div className="text-center py-20">
                    <Package className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900">No products found</h3>
                    <p className="text-slate-500">Start by adding your first product to the marketplace.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;