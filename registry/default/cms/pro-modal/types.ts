import type * as React from "react";
import type { VariantProps } from "class-variance-authority";
import type { buttonVariants } from "@/components/ui/button";

export type ProModalVariant = "dialog" | "sheet";

export type ProModalSide = "right" | "left" | "top" | "bottom";

export type ProModalSize = "sm" | "md" | "lg" | "xl";

export interface ModalOpenOptions<TData = unknown> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  data?: TData;
}

export interface UseModalOptions<TData = unknown> {
  defaultTitle?: React.ReactNode;
  defaultDescription?: React.ReactNode;
  defaultData?: TData;
  beforeOpen?: (options?: ModalOpenOptions<TData>) => void | Promise<void>;
  afterOpen?: (data: TData | undefined) => void;
  afterClose?: () => void;
}

export interface ModalBindProps<TData = unknown> {
  open: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  data?: TData;
  onClose: () => void;
  onAfterClose?: () => void;
}

export interface UseModalReturn<TData = unknown> {
  open: boolean;
  title: React.ReactNode;
  description: React.ReactNode;
  data: TData | undefined;
  openModal: (options?: ModalOpenOptions<TData>) => Promise<void>;
  close: () => void;
  setData: React.Dispatch<React.SetStateAction<TData | undefined>>;
  setTitle: React.Dispatch<React.SetStateAction<React.ReactNode>>;
  setDescription: React.Dispatch<React.SetStateAction<React.ReactNode>>;
  modalProps: ModalBindProps<TData>;
}

export interface ProModalProps<TData = unknown> {
  open: boolean;
  onClose: () => void;
  onAfterClose?: () => void;
  variant?: ProModalVariant;
  side?: ProModalSide;
  size?: ProModalSize;
  title?: React.ReactNode;
  description?: React.ReactNode;
  data?: TData;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  confirmVariant?: VariantProps<typeof buttonVariants>["variant"];
  onConfirm?: (close: () => void, data?: TData) => void | Promise<void>;
  confirmLoading?: boolean;
  closableWhileLoading?: boolean;
  showCloseButton?: boolean;
  destroyOnClose?: boolean;
  footer?: React.ReactNode | null;
  className?: string;
  children?: React.ReactNode;
}

export interface ConfirmOpenOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  variant?: "default" | "destructive";
  onConfirm?: () => void | Promise<void>;
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: React.ReactNode;
  variant?: "default" | "destructive";
  onConfirm?: () => void | Promise<void>;
  confirmLoading?: boolean;
}

export interface UseConfirmReturn {
  open: boolean;
  confirm: (options: ConfirmOpenOptions) => void;
  close: () => void;
  confirmProps: ConfirmDialogProps;
}
