"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { ProModalProps, ProModalSize } from "./types";

const DIALOG_SIZE_CLASS: Record<ProModalSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

const SHEET_SIZE_CLASS: Record<ProModalSize, string> = {
  sm: "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
  md: "data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md",
  lg: "data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl",
  xl: "data-[side=left]:sm:max-w-3xl data-[side=right]:sm:max-w-3xl",
};

function ModalExitSentinel({ open, onExited }: { open: boolean; onExited?: () => void }) {
  const openRef = React.useRef(open);
  const onExitedRef = React.useRef(onExited);

  React.useLayoutEffect(() => {
    openRef.current = open;
    onExitedRef.current = onExited;
  }, [open, onExited]);

  React.useEffect(() => {
    return () => {
      if (!openRef.current) {
        onExitedRef.current?.();
      }
    };
  }, []);

  return null;
}

export function ProModal<TData = unknown>({
  open,
  onClose,
  onAfterClose,
  variant = "dialog",
  side = "right",
  size = "md",
  title,
  description,
  data,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "default",
  onConfirm,
  confirmLoading: externalLoading,
  closableWhileLoading = false,
  showCloseButton = true,
  destroyOnClose = false,
  footer,
  className,
  children,
}: ProModalProps<TData>) {
  const [internalLoading, setInternalLoading] = React.useState(false);
  const [mountKey, setMountKey] = React.useState(0);
  const exitFiredRef = React.useRef(false);
  const isSubmitting = externalLoading ?? internalLoading;

  React.useLayoutEffect(() => {
    if (open) {
      exitFiredRef.current = false;
    }
  }, [open]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        if (isSubmitting && !closableWhileLoading) {
          return;
        }

        onClose();
      }
    },
    [closableWhileLoading, isSubmitting, onClose],
  );

  const handleExited = React.useCallback(() => {
    if (exitFiredRef.current) {
      return;
    }

    exitFiredRef.current = true;

    if (destroyOnClose) {
      setMountKey((prev) => prev + 1);
    }

    onAfterClose?.();
  }, [destroyOnClose, onAfterClose]);

  const handleConfirm = React.useCallback(async () => {
    if (onConfirm) {
      const result = onConfirm(onClose, data);

      if (result instanceof Promise) {
        setInternalLoading(true);

        try {
          await result;
        } finally {
          setInternalLoading(false);
        }
      }

      return;
    }

    onClose();
  }, [data, onClose, onConfirm]);

  const renderedFooter =
    footer === null ? null : footer !== undefined ? (
      footer
    ) : (
      <>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting && !closableWhileLoading}
          onClick={onClose}
        >
          {cancelText}
        </Button>
        <Button
          type="button"
          variant={confirmVariant}
          disabled={isSubmitting}
          onClick={() => void handleConfirm()}
        >
          {isSubmitting && <Spinner className="size-3.5" />}
          {confirmText}
        </Button>
      </>
    );

  const accessibleTitle = title || <span className="sr-only">Modal dialog</span>;

  const contentBody = (
    <React.Fragment key={destroyOnClose ? mountKey : undefined}>
      {children}
      <ModalExitSentinel open={open} onExited={handleExited} />
    </React.Fragment>
  );

  if (variant === "sheet") {
    return (
      <Sheet
        open={open}
        onOpenChange={handleOpenChange}
        onOpenChangeComplete={(nextOpen) => {
          if (!nextOpen) {
            handleExited();
          }
        }}
      >
        <SheetContent
          side={side}
          showCloseButton={showCloseButton && (!isSubmitting || closableWhileLoading)}
          className={cn("gap-0 overflow-hidden", SHEET_SIZE_CLASS[size], className)}
        >
          <SheetHeader className="shrink-0 border-b border-border/60 pr-10">
            <SheetTitle>{accessibleTitle}</SheetTitle>
            {description ? (
              <SheetDescription>{description}</SheetDescription>
            ) : (
              <SheetDescription className="sr-only">Modal panel content</SheetDescription>
            )}
          </SheetHeader>
          <div data-slot="pro-modal-body" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {contentBody}
          </div>
          {renderedFooter !== null && (
            <SheetFooter className="mt-0 shrink-0 border-t border-border/60 bg-muted/40 sm:flex-row sm:justify-end">
              {renderedFooter}
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) {
          handleExited();
        }
      }}
    >
      <DialogContent
        showCloseButton={showCloseButton && (!isSubmitting || closableWhileLoading)}
        className={cn(
          "flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0",
          DIALOG_SIZE_CLASS[size],
          className,
        )}
      >
        <DialogHeader className="shrink-0 border-b border-border/60 px-5 py-4 pr-10">
          <DialogTitle>{accessibleTitle}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">Modal dialog content</DialogDescription>
          )}
        </DialogHeader>
        <div data-slot="pro-modal-body" className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {contentBody}
        </div>
        {renderedFooter !== null && (
          <DialogFooter className="m-0 shrink-0 rounded-b-xl border-t border-border/60 bg-muted/40 px-5 py-3.5">
            {renderedFooter}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
