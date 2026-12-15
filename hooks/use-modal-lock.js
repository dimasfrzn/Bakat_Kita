"use client";

import { useEffect, useRef } from "react";

let lockCount = 0;
let savedBodyOverflow = "";

export function getModalLockCount() {
  return lockCount;
}

export function useModalLock({ isOpen = true, onClose } = {}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined" || typeof window === "undefined") {
      return undefined;
    }

    let locked = false;

    if (lockCount === 0) {
      savedBodyOverflow = document.body.style.overflow || "";
      document.body.style.overflow = "hidden";
    }
    lockCount += 1;
    locked = true;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCloseRef.current?.();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (locked) {
        locked = false;
        lockCount = Math.max(0, lockCount - 1);
        if (lockCount === 0) {
          document.body.style.overflow = savedBodyOverflow;
          savedBodyOverflow = "";
        }
      }
    };
  }, [isOpen]);
}
