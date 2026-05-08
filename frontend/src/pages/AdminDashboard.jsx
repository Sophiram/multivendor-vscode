import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, Store, Package, 
  TrendingUp, AlertCircle, CheckCircle, XCircle 
} from 'lucide-react';
import { getAdminDashboard, getAdminVendors, approveVendor, suspendVendor } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingVendors, setPendingVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardData, vendorData] = await Promise.all([
          getAdminDashboard(),
          getAdminVendors({ status: 'pending' })
        ]);
        
        // Safely extract data from response wrappers
        setStats(dashboardData?.data || dashboardData);
        
        const vendorsArray = vendorData?.data || vendorData;
        setPendingVendors(Array.isArray(vendorsArray) ? vendorsArray : []);
      } catch (error) {
        console.error("Failed to load admin data", error);
        // Add user feedback for errors
        alert("Could not load dashboard data. Please check if the backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApproveVendor = async (id) => {
    if (window.confirm('Approve this vendor application?')) {
      await approveVendor(id);
      // Refresh local state
      setPendingVendors(prev => prev.filter(v => v.id !== id));
      // Optionally refresh stats
      const newStats = await getAdminDashboard();
      setStats(newStats);
    }
  };

  const handleSuspendVendor = async (id) => {
    if (window.confirm('Are you sure you want to suspend this vendor?')) {
      await suspendVendor(id);
      alert('Vendor suspended');
      const data = await getAdminVendors({ status: 'pending' });
      const vendorsArray = data?.data || data;
      setPendingVendors(Array.isArray(vendorsArray) ? vendorsArray : []);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Marketplace Overview...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <header className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
          <LayoutDashboard className="w-8 h-8 text-blue-600" />
          Administrator Dashboard
        </h1>
        <p className="text-gray-500 text-sm">Real-time marketplace performance and management</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={<TrendingUp />} title="Total Revenue" value={`$${stats?.total_sales || 0}`} color="bg-green-100 text-green-600" />
        <StatCard icon={<Store />} title="Active Vendors" value={stats?.counts?.vendors || 0} color="bg-blue-100 text-blue-600" />
        <StatCard icon={<Users />} title="Total Customers" value={stats?.counts?.customers || 0} color="bg-purple-100 text-purple-600" />
        <StatCard icon={<Package />} title="Total Products" value={stats?.counts?.products || 0} color="bg-orange-100 text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Vendor Approval Section */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Pending Vendor Approvals
            </h2>
            <span className="bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full font-medium">
              {pendingVendors.length} Waiting
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3">Store Name</th>
                  <th className="px-6 py-3">Owner</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendingVendors.map(vendor => (
                  <tr key={vendor.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{vendor.store_name}</td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{vendor.owner_name || 'N/A'}</td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button 
                        onClick={() => handleApproveVendor(vendor.id)}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleSuspendVendor(vendor.id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <XCircle className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingVendors.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-6 py-8 text-center text-gray-400 italic">No pending applications</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Settings / Commission */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-500" />
            Platform Commission
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600 font-bold uppercase mb-1">Standard Rate</p>
              <p className="text-2xl font-bold text-blue-900">10%</p>
              <p className="text-xs text-blue-500 mt-1 italic">Applied to all vendor sales</p>
            </div>
            <button className="w-full py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors text-sm font-medium">
              Manage Commission Rules
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

export default AdminDashboard;