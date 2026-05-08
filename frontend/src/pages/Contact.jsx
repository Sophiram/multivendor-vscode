import React from 'react';

const Contact = () => (
  <div className="container mx-auto p-4">
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm p-8">
      <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
      <p className="text-gray-600 mb-6">
        Have a question or need help? Reach out to our support team and we’ll get back to you shortly.
      </p>
      <div className="space-y-4 text-gray-700">
        <div>
          <h2 className="text-2xl font-semibold">Email</h2>
          <p>support@marketplace.example.com</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Phone</h2>
          <p>+1 (800) 123-4567</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Address</h2>
          <p>123 Marketplace Avenue, Suite 100</p>
        </div>
      </div>
    </div>
  </div>
);

export default Contact;
