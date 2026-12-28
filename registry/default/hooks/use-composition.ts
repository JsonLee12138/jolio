"use client";

import * as React from "react";

export function isImeComposing(
  event: React.KeyboardEvent | KeyboardEvent,
  isComposingRef?: boolean,
): boolean {
  const nativeEvent = "nativeEvent" in event ? event.nativeEvent : event;

  return (
    Boolean(isComposingRef) ||
    Boolean(nativeEvent.isComposing) ||
    nativeEvent.key === "Process" ||
    nativeEvent.keyCode === 229
  );
}

export interface UseCompositionOptions<T extends HTMLElement> {
  onCompositionStart?: React.CompositionEventHandler<T>;
  onCompositionEnd?: React.CompositionEventHandler<T>;
  onKeyDown?: React.KeyboardEventHandler<T>;
  onPressEnter?: React.KeyboardEventHandler<T>;
}

export interface UseCompositionReturn<T extends HTMLElement> {
  isComposingRef: React.RefObject<boolean>;
  isComposing: (event: React.KeyboardEvent<T> | KeyboardEvent) => boolean;
  reset: () => void;
  onCompositionStart: React.CompositionEventHandler<T>;
  onCompositionEnd: React.CompositionEventHandler<T>;
  onKeyDown: React.KeyboardEventHandler<T>;
}

export function useComposition<T extends HTMLElement>({
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onPressEnter,
}: UseCompositionOptions<T> = {}): UseCompositionReturn<T> {
  const isComposingRef = React.useRef(false);

  const handleCompositionStart = React.useCallback<React.CompositionEventHandler<T>>(
    (event) => {
      isComposingRef.current = true;
      onCompositionStart?.(event);
    },
    [onCompositionStart],
  );

  const handleCompositionEnd = React.useCallback<React.CompositionEventHandler<T>>(
    (event) => {
      isComposingRef.current = false;
      onCompositionEnd?.(event);
    },
    [onCompositionEnd],
  );

  const handleKeyDown = React.useCallback<React.KeyboardEventHandler<T>>(
    (event) => {
      onKeyDown?.(event);

      if (event.defaultPrevented) {
        return;
      }

      if (onPressEnter && event.key === "Enter" && !isImeComposing(event, isComposingRef.current)) {
        onPressEnter(event);
      }
    },
    [onKeyDown, onPressEnter],
  );

  const isComposing = React.useCallback(
    (event: React.KeyboardEvent<T> | KeyboardEvent) =>
      isImeComposing(event, isComposingRef.current),
    [],
  );

  const reset = React.useCallback(() => {
    isComposingRef.current = false;
  }, []);

  return {
    isComposingRef,
    isComposing,
    reset,
    onCompositionStart: handleCompositionStart,
    onCompositionEnd: handleCompositionEnd,
    onKeyDown: handleKeyDown,
  };
}
