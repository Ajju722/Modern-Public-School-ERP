import React from 'react';
import { useForm, UseFormReturn, SubmitHandler, FieldValues, DefaultValues, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z, ZodType } from 'zod';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export interface FormProps<T extends FieldValues> {
  schema: ZodType<any, any, any>;
  onSubmit: SubmitHandler<T>;
  defaultValues?: DefaultValues<T>;
  children: (methods: UseFormReturn<T>) => React.ReactNode;
  className?: string;
}

export function Form<T extends FieldValues>({
  schema,
  onSubmit,
  defaultValues,
  children,
  className
}: FormProps<T>) {
  const methods = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues
  });

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className={cn("space-y-4", className)}>
      {children(methods)}
    </form>
  );
}

interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  methods: UseFormReturn<T>;
  type?: string;
  placeholder?: string;
  description?: string;
}

export function FormField<T extends FieldValues>({
  name,
  label,
  methods,
  type = "text",
  placeholder,
  description
}: FormFieldProps<T>) {
  const { register, formState: { errors } } = methods;
  const error = errors[name]?.message as string | undefined;

  return (
    <div className="flex flex-col space-y-1.5">
      <label htmlFor={name} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground">
        {label}
      </label>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        error={!!error}
        {...register(name)}
      />
      {description && !error && <p className="text-[0.8rem] text-muted-foreground">{description}</p>}
      {error && <p className="text-[0.8rem] font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function SubmitButton({ isLoading, children }: { isLoading?: boolean, children: React.ReactNode }) {
  return (
    <Button type="submit" isLoading={isLoading} className="w-full sm:w-auto">
      {children}
    </Button>
  );
}
