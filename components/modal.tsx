"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";
import { X } from "lucide-react";
export function Modal({
  title,
  close,
  children,
  drawer = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  drawer?: boolean;
}) {
  const previous = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open
      onOpenChange={(state) => {
        if (!state) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content
          onCloseAutoFocus={(event) => {
            if (previous.current?.isConnected) {
              event.preventDefault();
              previous.current.focus();
            }
          }}
          onOpenAutoFocus={(event) => {
            previous.current = document.activeElement as HTMLElement;
            const field = (event.target as HTMLElement).querySelector("input");
            if (field) {
              event.preventDefault();
              field.focus();
            }
          }}
          aria-describedby={undefined}
          className={drawer ? "modal drawer" : "modal"}
        >
          <div className="flex gap-4 justify-between items-start">
            <Dialog.Title className="text-2xl font-semibold tracking-tight">
              {title}
            </Dialog.Title>
            <Dialog.Close className="round" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span key={t} className="tag">
          {t}
        </span>
      ))}
    </div>
  );
}
