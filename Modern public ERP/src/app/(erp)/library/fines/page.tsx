'use client';

import React, { useState, useEffect } from 'react';
import { fetcher } from '@/lib/fetcher';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function FinesManagement() {
  const [fines, setFines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await fetcher<any[]>('/api/library/fines');
      setFines(data);
    } catch (err) {
      toast.error('Failed to load fines data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await fetcher('/api/library/fines', {
        method: 'PUT',
        body: JSON.stringify({ id, status }),
      });
      toast.success(`Fine marked as ${status}`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update fine status');
    }
  };

  const columns = [
    { header: 'Student', accessorKey: 'studentName', cell: (row: any) => row.student?.user?.name || 'Unknown' },
    { header: 'Class', accessorKey: 'className', cell: (row: any) => `${row.student?.className?.name} ${row.student?.section}` },
    { header: 'Book', accessorKey: 'bookTitle', cell: (row: any) => row.bookIssue?.bookCopy?.book?.title || 'Unknown' },
    { header: 'Amount', accessorKey: 'amount', cell: (row: any) => `₹${row.amount}` },
    { header: 'Date', accessorKey: 'createdAt', cell: (row: any) => new Date(row.createdAt).toLocaleDateString() },
    { header: 'Status', accessorKey: 'status', cell: (row: any) => (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${
        row.status === 'PAID' ? 'bg-green-100 text-green-800' :
        row.status === 'WAIVED' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'
      }`}>
        {row.status}
      </span>
    ) },
    {
      header: 'Actions',
      accessorKey: 'actions',
      cell: (row: any) => row.status === 'UNPAID' ? (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(row.id, 'PAID')} className="text-green-600 border-green-200 hover:bg-green-50">
            Pay
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(row.id, 'WAIVED')} className="text-gray-600 hover:bg-gray-50">
            Waive
          </Button>
        </div>
      ) : '-'
    }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Library Fines</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <DataTable
          columns={columns}
          data={fines}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
