'use client';

import React, { useEffect, useState } from 'react';
import { fetcher } from '@/lib/fetcher';
import Link from 'next/link';
import { Book, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LibraryDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    issuedBooks: 0,
    overdueBooks: 0,
    unpaidFines: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetcher<any>('/api/library/dashboard');
        setStats(data);
      } catch (err) {
        toast.error('Failed to load dashboard statistics');
      } finally {
        setIsLoading(false);
      }
    };
    loadStats();
  }, []);

  if (isLoading) return <div className="p-6">Loading dashboard...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Library Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Book size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Books</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats.totalBooks}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Issued Books</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats.issuedBooks}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-full">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Overdue Books</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats.overdueBooks}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Unpaid Fines</p>
            <h3 className="text-2xl font-bold text-gray-900">₹{stats.unpaidFines}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/library/books" className="block bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Book Management</h3>
          <p className="text-gray-500 text-sm">Add, edit, or remove books and categories from the library catalog.</p>
        </Link>
        <Link href="/library/issues" className="block bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Issue / Return</h3>
          <p className="text-gray-500 text-sm">Issue books to students, process returns, and track borrowed history.</p>
        </Link>
        <Link href="/library/fines" className="block bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Fine Management</h3>
          <p className="text-gray-500 text-sm">View outstanding fines, mark them as paid, or waive them off.</p>
        </Link>
      </div>
    </div>
  );
}
