'use client';

import React, { useState, useEffect } from 'react';
import { z } from 'zod';
import { fetcher } from '@/lib/fetcher';
import { DataTable } from '@/components/shared/DataTable';
import { Form, FormField, SubmitButton } from '@/components/shared/Form';
import { Button } from '@/components/ui/Button';
import { Plus, Check, ArrowRightLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const issueSchema = z.object({
  barcode: z.string().min(3, 'Barcode is required'),
  studentId: z.string().min(1, 'Student is required'),
  dueDate: z.string().min(1, 'Due date is required'),
});

const returnSchema = z.object({
  issueId: z.string().min(1, 'Issue ID required'),
  condition: z.string().min(1, 'Condition is required'),
  fineAmount: z.string().optional(),
  remarks: z.string().optional(),
});

export default function IssuesManagement() {
  const [issues, setIssues] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [activeModal, setActiveModal] = useState<'NONE' | 'ISSUE' | 'RETURN'>('NONE');
  const [selectedIssue, setSelectedIssue] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [iData, sData] = await Promise.all([
        fetcher<any[]>('/api/library/issues'),
        fetcher<any[]>('/api/students')
      ]);
      setIssues(iData);
      setStudents(sData);
    } catch (err) {
      toast.error('Failed to load issues data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleIssueBook = async (values: any) => {
    try {
      await fetcher('/api/library/issues', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      toast.success('Book issued successfully');
      setActiveModal('NONE');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to issue book');
    }
  };

  const handleReturnBook = async (values: any) => {
    try {
      await fetcher('/api/library/returns', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      toast.success('Book returned successfully');
      setActiveModal('NONE');
      setSelectedIssue(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to return book');
    }
  };

  const columns = [
    { header: 'Book Title', accessorKey: 'bookTitle', cell: (row: any) => row.bookCopy?.book?.title || 'Unknown' },
    { header: 'Barcode', accessorKey: 'barcode', cell: (row: any) => row.bookCopy?.barcode || 'N/A' },
    { header: 'Student', accessorKey: 'studentName', cell: (row: any) => row.student?.user?.name || 'Unknown' },
    { header: 'Class', accessorKey: 'className', cell: (row: any) => `${row.student?.className?.name} ${row.student?.section}` },
    { header: 'Issue Date', accessorKey: 'issueDate' },
    { header: 'Due Date', accessorKey: 'dueDate' },
    { header: 'Status', accessorKey: 'status', cell: (row: any) => (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${
        row.status === 'ISSUED' ? 'bg-blue-100 text-blue-800' :
        row.status === 'RETURNED' ? 'bg-green-100 text-green-800' :
        row.status === 'OVERDUE' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
      }`}>
        {row.status}
      </span>
    ) },
    {
      header: 'Actions',
      accessorKey: 'actions',
      cell: (row: any) => row.status === 'ISSUED' || row.status === 'OVERDUE' ? (
        <Button size="sm" variant="outline" onClick={() => { setSelectedIssue(row); setActiveModal('RETURN'); }}>
          Return
        </Button>
      ) : '-'
    }
  ];

  const studentOptions = students.map(s => ({
    label: `${s.user.name} (${s.admissionNo})`,
    value: s.id
  }));

  const conditionOptions = [
    { label: 'Good', value: 'GOOD' },
    { label: 'Damaged', value: 'DAMAGED' },
    { label: 'Lost', value: 'LOST' }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Issue / Return Books</h1>
        <Button onClick={() => setActiveModal('ISSUE')} className="flex items-center gap-2">
          <ArrowRightLeft size={16} /> Issue Book
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <DataTable
          columns={columns}
          data={issues}
          isLoading={isLoading}
        />
      </div>

      {activeModal === 'ISSUE' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Issue Book</h2>
              <button onClick={() => setActiveModal('NONE')} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6">
              <Form schema={issueSchema} onSubmit={handleIssueBook}>
                {(methods) => (
                  <>
                    <FormField name="barcode" label="Book Barcode" methods={methods} />
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-sm font-medium leading-none text-foreground">Select Student</label>
                      <select
                        {...methods.register('studentId')}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select Student</option>
                        {studentOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      {methods.formState.errors.studentId?.message && (
                        <p className="text-sm text-destructive">{methods.formState.errors.studentId.message as string}</p>
                      )}
                    </div>
                    <FormField name="dueDate" label="Due Date" type="date" methods={methods} />
                    <div className="mt-6 flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setActiveModal('NONE')} type="button">Cancel</Button>
                      <SubmitButton>Issue Book</SubmitButton>
                    </div>
                  </>
                )}
              </Form>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'RETURN' && selectedIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Return Book</h2>
              <button onClick={() => { setActiveModal('NONE'); setSelectedIssue(null); }} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6">
              <div className="mb-4 p-3 bg-gray-50 rounded text-sm text-gray-700">
                <p><strong>Book:</strong> {selectedIssue.bookCopy?.book?.title}</p>
                <p><strong>Student:</strong> {selectedIssue.student?.user?.name}</p>
              </div>
              <Form 
                schema={returnSchema} 
                onSubmit={handleReturnBook}
                defaultValues={{ issueId: selectedIssue.id, condition: 'GOOD', fineAmount: '0', remarks: '' } as any}
              >
                {(methods) => (
                  <>
                    <div className="hidden"><FormField name="issueId" label="ID" methods={methods} /></div>
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-sm font-medium leading-none text-foreground">Return Condition</label>
                      <select
                        {...methods.register('condition')}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {conditionOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <FormField name="fineAmount" label="Fine Amount (₹)" type="number" methods={methods} />
                    <FormField name="remarks" label="Remarks (Optional)" methods={methods} />
                    <div className="mt-6 flex justify-end gap-3">
                      <Button variant="outline" onClick={() => { setActiveModal('NONE'); setSelectedIssue(null); }} type="button">Cancel</Button>
                      <SubmitButton>Confirm Return</SubmitButton>
                    </div>
                  </>
                )}
              </Form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
