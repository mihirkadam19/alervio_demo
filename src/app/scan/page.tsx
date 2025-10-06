"use client";

import { useEffect, useState } from "react";
import Tesseract from "tesseract.js";
import Link from "next/link";

type Row = { item: string; allergens: string[] };

export default function ScanPage() {
  const [image, setImage] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [rawText, setRawText] = useState("");

  // load previously uploaded image from session
  useEffect(() => {
    const img = sessionStorage.getItem("alervio_scan_image");
    if (img) setImage(img);
  }, []);

  // main OCR + backend call
  useEffect(() => {
    const run = async () => {
      if (!image) return;

      setIsProcessing(true);
      setRows([]);
      setProgress(0);

      // 🧠 OCR extraction
      const {
        data: { text },
      } = await Tesseract.recognize(image, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      setRawText(text);

      // 🚀 Send extracted text to backend for NLP allergen analysis
      try {
        const res = await fetch("http://127.0.0.1:8000/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });

        if (!res.ok) throw new Error("Backend request failed");

        const data = await res.json();
        setRows(data.rows);
      } catch (err) {
        console.error("Error calling backend:", err);
        setRows([]);
      }

      setIsProcessing(false);
      setProgress(100);
    };

    run();
  }, [image]);

  // handle file upload
  const handleLocalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      sessionStorage.setItem("alervio_scan_image", dataUrl);
      setImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // 🖥️ UI rendering
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-100 via-cyan-50 to-white flex items-center justify-center">
      {/* 🧭 Back Button */}
      <Link
        href="/"
        className="absolute top-6 left-6 text-alervio-primary font-medium hover:underline text-sm md:text-base"
      >
        ← Back
      </Link>

      {/* 📄 Split Card */}
      <div className="flex flex-col md:flex-row w-full max-w-6xl h-[90vh] bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
        {/* LEFT SIDE - Image */}
        <div className="md:w-1/2 w-full bg-gradient-to-br from-cyan-50 to-blue-100 p-6 flex flex-col justify-center items-center">
          <h1 className="text-2xl font-bold text-alervio-primary mb-4">
            Menu Image
          </h1>

          {!image ? (
            <div className="flex flex-col items-center text-center">
              <p className="text-gray-600 mb-3 text-lg">Upload a menu image</p>
              <label className="cursor-pointer bg-alervio-primary text-white px-4 py-2 rounded-lg shadow hover:bg-alervio-primary/90 transition">
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLocalUpload}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            <>
              <img
                src={image}
                alt="Menu"
                className="max-h-[60vh] rounded-lg shadow-md border border-gray-300 object-contain"
              />

              {isProcessing && (
                <div className="w-full mt-4">
                  <p className="text-gray-700 mb-2 text-sm font-medium text-center">
                    Extracting text... {progress}%
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-alervio-primary h-3 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* RIGHT SIDE - Results */}
        <div className="md:w-1/2 w-full p-6 flex flex-col">
          <h2 className="text-2xl font-semibold text-alervio-primary mb-4 border-b pb-2">
            Allergen Analysis
          </h2>

          {isProcessing && (
            <p className="text-gray-600 italic text-center mt-8">
              Scanning menu, please wait...
            </p>
          )}

          {!isProcessing && rows.length > 0 && (
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-alervio-primary text-white sticky top-0">
                  <tr>
                    <th className="p-3 text-left w-2/3">Food Item</th>
                    <th className="p-3 text-left">Allergens</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr
                      key={i}
                      className="border-b hover:bg-blue-50 transition"
                    >
                      <td className="p-3 font-medium text-gray-800">
                        {r.item}
                      </td>
                      <td className="p-3 space-x-2">
                        {r.allergens.map((a, j) => (
                          <span
                            key={j}
                            className="inline-block bg-red-100 text-red-600 text-xs font-semibold px-2 py-1 rounded-full"
                          >
                            {a}
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isProcessing && image && rows.length === 0 && rawText && (
            <div className="flex flex-col items-center justify-center h-full">
              <p className="text-green-600 font-semibold text-lg">
                ✅ No allergens detected in this menu!
              </p>
            </div>
          )}

          {!image && (
            <p className="text-gray-500 italic text-center mt-10">
              Upload a menu image to analyze allergens.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
