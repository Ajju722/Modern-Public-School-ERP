'use client';

import React, { useState, useEffect } from 'react';
import { z } from 'zod';
import { fetcher } from '@/lib/fetcher';
import { DataTable } from '@/components/shared/DataTable';
import { SearchFilter } from '@/components/shared/SearchFilter';
import { Form, FormField, SubmitButton } from '@/components/shared/Form';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { FileUpload } from '@/components/ui/FileUpload';
import { Button } from '@/components/ui/Button';
import { Plus, Edit, Trash, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const homeworkSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(5, 'Description is required'),
  classId: z.string().min(1, 'Class is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  publishDate: z.string().min(1, 'Publish Date is required'),
  dueDate: z.string().min(1, 'Due Date is required'),
  priority: z.string().optional(),
  status: z.string().optional(),
});

type HomeworkFormValues = z.infer<typeof homeworkSchema>;

export default function HomeworkPage() {
  const [data, setData] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  const [attachment, setAttachment] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const hw = await fetcher<any[]>('/api/homework');
      setData(hw);
      
      // Attempt to load masters for dropdowns if available
      try {
        const cls = await fetcher<any[]>('/api/classes');
        setClasses(cls);
      } catch(e) {}
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to load homework');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileUpload = async (file: File | null) => {
    if (!file) {
      setAttachment(null);
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetcher<{ url: string }>('/api/upload', {
        method: 'POST',
        // Do not set Content-Type header when sending FormData! fetch does it automatically
        body: formData,
        headers: { 'Content-Type': 'undefined' } 
      });
      setAttachment(res.url);
      toast.success('File uploaded');
    } catch (e: any) {
      toast.error(e.message || 'Failed to upload');
    }
  };

  const onSubmit = async (values: HomeworkFormValues) => {
    setIsSubmitting(true);
    try {
      const payload = { ...values, attachment };
      
      if (editingId) {
        await fetcher(`/api/homework/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast.success('Homework updated');
      } else {
        await fetcher('/api/homework', {
          method: 'POST',
          body: JSON.stringify({ ...payload, teacherId: 'assigned-by-backend' }) 
        });
        toast.success('Homework created');
      }
      setIsModalOpen(false);
      setEditingId(null);
      setAttachment(null);
      fetchData();
    } catch (e: any) {
      toast.error(e.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await fetcher(`/api/homework/${deleteId}`, { method: 'DELETE' });
      toast.success('Homework deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete');
    } finally {
      setDeleteId(null);
    }
  };

  const columns = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'Class', accessorKey: 'class', cell: (row: any) => `${row.class?.name} ${row.class?.section}` },
    { header: 'Subject', accessorKey: 'subject', cell: (row: any) => row.subject?.name },
    { header: 'Due Date', accessorKey: 'dueDate' },
    { header: 'Status', accessorKey: 'status', cell: (row: any) => (
      <span className={`px-2 py-1 rounded-full text-xs font-bold ${row.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
        {row.status}
      </span>
    )},
    { header: 'Actions', accessorKey: 'id', cell: (row: any) => (
      <div className="flex gap-2">
        {row.attachment && (
          <Button variant="ghost" size="icon" onClick={() => window.open(row.attachment)}>
            <Download className="w-4 h-4 text-blue-500" />
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={() => {
          setEditingId(row.id);
          setAttachment(row.attachment);
          setIsModalOpen(true);
        }}>
          <Edit className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.id)}>
          <Trash className="w-4 h-4 text-destructive" />
        </Button>
      </div>
    )}
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Homework Management</h1>
          <p className="text-muted-foreground">Manage and assign homework across classes.</p>
        </div>
        <Button onClick={() => { setIsModalOpen(true); setEditingId(null); setAttachment(null); }}>
          <Plus className="w-4 h-4 mr-2" />
          Create Homework
        </Button>
      </div>

      <DataTable 
        columns={columns}
        data={data}
        isLoading={isLoading}
        error={error}
        searchKey="title"
        onRetry={fetchData}
      />

      <ConfirmationDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Homework"
        description="Are you sure you want to delete this homework? This action cannot be undone."
        isDangerous
      />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-xl p-6 overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit' : 'Create'} Homework</h2>
            <Form<HomeworkFormValues>
              schema={homeworkSchema}
              onSubmit={onSubmit}
              defaultValues={
                editingId ? data.find(d => d.id === editingId) : { priority: 'NORMAL', status: 'PUBLISHED' }
              }
            >
              {(methods) => (
                <div className="space-y-4">
                  <FormField name="title" label="Title" methods={methods} placeholder="e.g. Algebra Chapter 2" />
                  <FormField name="description" label="Description" methods={methods} placeholder="Instructions..." type="textarea" />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField name="classId" label="Class ID" methods={methods} />
                    <FormField name="subjectId" label="Subject ID" methods={methods} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField name="publishDate" label="Publish Date" type="date" methods={methods} />
                    <FormField name="dueDate" label="Due Date" type="date" methods={methods} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField name="priority" label="Priority" methods={methods} placeholder="NORMAL / HIGH" />
                    <FormField name="status" label="Status" methods={methods} placeholder="DRAFT / PUBLISHED" />
                  </div>

                  <div className="py-2">
                    <label className="text-sm font-medium mb-1 block">Attachment (Optional)</label>
                    <FileUpload onFileSelect={handleFileUpload} accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" />
                    {attachment && <p className="text-xs text-emerald-600 mt-1">File attached: {attachment.split('/').pop()}</p>}
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <SubmitButton isLoading={isSubmitting}>Save</SubmitButton>
                  </div>
                </div>
              )}
            </Form>
          </div>
        </div>
      )}
    </div>
  );
}
