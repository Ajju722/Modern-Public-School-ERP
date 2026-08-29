'use client';

import React, { useState, useEffect } from 'react';
import { z } from 'zod';
import { fetcher } from '@/lib/fetcher';
import { DataTable } from '@/components/shared/DataTable';
import { Form, FormField, SubmitButton } from '@/components/shared/Form';
import { Button } from '@/components/ui/Button';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const bookSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  title: z.string().min(2, 'Title is required'),
  isbn: z.string().min(5, 'ISBN is required'),
  author: z.string().min(2, 'Author is required'),
  publisher: z.string().optional(),
  edition: z.string().optional(),
  language: z.string().optional(),
  rackNumber: z.string().optional(),
  shelfNumber: z.string().optional(),
  totalCopies: z.string().min(1, 'Total copies required').regex(/^\d+$/, 'Must be a number'),
});

export default function BooksManagement() {
  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [bData, cData] = await Promise.all([
        fetcher<any[]>('/api/library/books'),
        fetcher<any[]>('/api/library/categories')
      ]);
      setBooks(bData);
      setCategories(cData);
    } catch (err) {
      toast.error('Failed to load books data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddBook = async (values: any) => {
    try {
      await fetcher('/api/library/books', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      toast.success('Book added successfully');
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add book');
    }
  };

  const columns = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'ISBN', accessorKey: 'isbn' },
    { header: 'Author', accessorKey: 'author' },
    { header: 'Category', accessorKey: 'category', cell: (row: any) => row.category?.name || 'N/A' },
    { header: 'Available / Total', accessorKey: 'copies', cell: (row: any) => `${row.availableCopies} / ${row.totalCopies}` },
    { header: 'Rack-Shelf', accessorKey: 'rack', cell: (row: any) => `${row.rackNumber || '-'}-${row.shelfNumber || '-'}` },
  ];

  const categoryOptions = categories.map(c => ({ label: c.name, value: c.id }));

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Books Catalog</h1>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} /> Add Book
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <DataTable
          columns={columns}
          data={books}
          isLoading={isLoading}
        />
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New Book</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <Form schema={bookSchema} onSubmit={handleAddBook}>
                {(methods) => (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField name="title" label="Book Title" methods={methods} />
                      <FormField name="isbn" label="ISBN (Must be unique)" methods={methods} />
                      <div className="flex flex-col space-y-1.5">
                        <label className="text-sm font-medium leading-none text-foreground">Category</label>
                        <select
                          {...methods.register('categoryId')}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">Select Category</option>
                          {categoryOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                        {methods.formState.errors.categoryId?.message && (
                          <p className="text-sm text-destructive">{methods.formState.errors.categoryId.message as string}</p>
                        )}
                      </div>
                      <FormField name="author" label="Author" methods={methods} />
                      <FormField name="publisher" label="Publisher" methods={methods} />
                      <FormField name="edition" label="Edition" methods={methods} />
                      <FormField name="language" label="Language" methods={methods} />
                      <FormField name="rackNumber" label="Rack Number" methods={methods} />
                      <FormField name="shelfNumber" label="Shelf Number" methods={methods} />
                      <FormField name="totalCopies" label="Total Copies" type="number" methods={methods} />
                    </div>
                    
                    <div className="mt-6 flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
                      <SubmitButton>Save Book</SubmitButton>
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
