"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { UploadIcon } from "lucide-react";

interface FileHandlerProps {
  onFile: (text: string, name: string) => void;
}

interface ToolFileInputProps extends FileHandlerProps {
  accept?: string;
  label?: string;
}

/** Button that loads a local text file into a tool. */
export function ToolFileInput({ onFile, accept, label = "Upload" }: ToolFileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          onFile(await file.text(), file.name);
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        className="gap-2"
        onClick={() => inputRef.current?.click()}
      >
        <UploadIcon className="h-4 w-4" />
        {label}
      </Button>
    </>
  );
}

interface FileDropZoneProps extends FileHandlerProps {
  children: React.ReactNode;
  className?: string;
}

/** Wraps content so a dropped text file is loaded into the tool. */
export function FileDropZone({ onFile, children, className }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div
      className={cn(
        "rounded-xl transition-shadow",
        isDragging && "ring-primary ring-2 ring-offset-2",
        className
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={async (event) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(await file.text(), file.name);
      }}
    >
      {children}
    </div>
  );
}
