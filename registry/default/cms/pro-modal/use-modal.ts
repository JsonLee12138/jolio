"use client";

import * as React from "react";
import type {
  ConfirmDialogProps,
  ConfirmOpenOptions,
  ModalBindProps,
  ModalOpenOptions,
  UseConfirmReturn,
  UseModalOptions,
  UseModalReturn,
} from "./types";

export function useModal<TData = unknown>(
  options: UseModalOptions<TData> = {},
): UseModalReturn<TData> {
  const {
    defaultTitle = "",
    defaultDescription,
    defaultData,
    beforeOpen,
    afterOpen,
    afterClose,
  } = options;

  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState<React.ReactNode>(defaultTitle);
  const [description, setDescription] = React.useState<React.ReactNode>(defaultDescription);
  const [data, setData] = React.useState<TData | undefined>(defaultData);

  const dataRef = React.useRef(data);
  const openRef = React.useRef(open);

  React.useEffect(() => {
    dataRef.current = data;
  }, [data]);

  React.useEffect(() => {
    openRef.current = open;
  }, [open]);

  const openModal = React.useCallback(
    async (openOptions?: ModalOpenOptions<TData>) => {
      if (beforeOpen) {
        await beforeOpen(openOptions);
      }

      const nextTitle =
        openOptions && "title" in openOptions && openOptions.title !== undefined
          ? openOptions.title
          : defaultTitle;

      const nextDescription =
        openOptions && "description" in openOptions ? openOptions.description : defaultDescription;

      const hasData = Boolean(
        openOptions && "data" in openOptions && openOptions.data !== undefined,
      );

      const nextData = hasData ? openOptions?.data : defaultData;

      setTitle(nextTitle);
      setDescription(nextDescription);
      setData(nextData);
      dataRef.current = nextData;

      openRef.current = true;
      setOpen(true);
      requestAnimationFrame(() => {
        afterOpen?.(dataRef.current);
      });
    },
    [afterOpen, beforeOpen, defaultData, defaultDescription, defaultTitle],
  );

  const close = React.useCallback(() => {
    openRef.current = false;
    setOpen(false);
  }, []);

  const handleAfterClose = React.useCallback(() => {
    // Guard against stale cleanup if the modal was reopened before exit completed.
    if (openRef.current) {
      return;
    }

    setData(defaultData);
    dataRef.current = defaultData;
    afterClose?.();
  }, [afterClose, defaultData]);

  const modalProps = React.useMemo<ModalBindProps<TData>>(
    () => ({
      open,
      title,
      description,
      data,
      onClose: close,
      onAfterClose: handleAfterClose,
    }),
    [open, title, description, data, close, handleAfterClose],
  );

  return {
    open,
    title,
    description,
    data,
    openModal,
    close,
    setData,
    setTitle,
    setDescription,
    modalProps,
  };
}

export function useConfirm(): UseConfirmReturn {
  const [open, setOpen] = React.useState(false);

  const [options, setOptions] = React.useState<ConfirmOpenOptions>({
    title: "Confirm action",
  });

  const confirm = React.useCallback((nextOptions: ConfirmOpenOptions) => {
    setOptions(nextOptions);
    setOpen(true);
  }, []);

  const close = React.useCallback(() => {
    setOpen(false);
  }, []);

  const confirmProps = React.useMemo<ConfirmDialogProps>(
    () => ({
      open,
      onClose: close,
      title: options.title,
      description: options.description,
      confirmText: options.confirmText,
      cancelText: options.cancelText,
      variant: options.variant,
      onConfirm: options.onConfirm,
    }),
    [open, close, options],
  );

  return {
    open,
    confirm,
    close,
    confirmProps,
  };
}
