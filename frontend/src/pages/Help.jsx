import React from 'react';

const Help = () => (
  <div className="container mx-auto p-4">
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm p-8">
      <h1 className="text-4xl font-bold mb-4">Help Center</h1>
      <p className="text-gray-600 mb-6">
        Need assistance? Find answers to common questions and get support for your orders, accounts, and shopping experience.
      </p>
      <div className="space-y-4 text-gray-700">
        <div>
          <h2 className="text-2xl font-semibold">Order Support</h2>
          <p>Check order status, returns, and shipping information.</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Account Assistance</h2>
          <p>Reset passwords, update profile details, and manage your account.</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Payment and Billing</h2>
          <p>Learn about accepted payment methods and invoicing.</p>
        </div>
      </div>
    </div>
  </div>
);

export default Help;
