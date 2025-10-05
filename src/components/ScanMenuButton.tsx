"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

export default function ScanMenuButton() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  const handleClick = () => {
    inputRef.current?.click(); // open OS file picker immediately
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // put the image in sessionStorage so the /scan page can read it
      sessionStorage.setItem("alervio_scan_image", dataUrl);
      router.push("/scan"); // go to scan page to process & show results
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={handleClick}
        className="focus:outline-none cursor-pointer"
        aria-label="Scan Menu"
        title="Scan Menu"
      >
        <div className="w-10 h-10 bg-alervio-accent rounded-lg flex items-center justify-center mx-auto mb-2 hover:scale-105 transition-transform cursor-pointer">
          <svg
            className="w-5 h-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
          </svg>
        </div>
        <p className="text-xs text-gray-600">Scan Menu</p>
      </button>

      {/* hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        style={{ display: "none" }}
      />
    </div>
  );
}
