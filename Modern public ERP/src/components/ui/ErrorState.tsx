import React from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description = "We encountered an unexpected error while processing your request.",
  onRetry,
  className
}: ErrorStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-destructive/10 border-destructive/20", className)}>
      <div className="rounded-full bg-destructive/20 p-4 mb-4 text-destructive flex items-center justify-center">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold mb-1 text-destructive">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6 text-sm">{description}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="border-destructive/30 hover:bg-destructive/10 text-destructive">
          <RefreshCcw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
}
