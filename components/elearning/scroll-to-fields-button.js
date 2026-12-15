"use client";

export default function ScrollToFieldsButton({ targetId = "pilih-bidang", className = "", children }) {
  function handleClick() {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
