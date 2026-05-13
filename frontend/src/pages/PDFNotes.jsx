import { useState, useEffect } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Document, Page, pdfjs } from "react-pdf";
import { useTheme } from "../context/ThemeContext";

// ✅ Use the exact worker version matching pdfjs-dist@2.16.105
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;

const API_BASE = "http://localhost:8000/api";

export default function PDFNotes() {
  const { darkMode } = useTheme();
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");

  useEffect(() => {
    fetchPdfs();
  }, []);

  const fetchPdfs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/pdf-notes/`, {
        headers: { Authorization: "Bearer dummy-token" },
      });
      setPdfs(res.data);
    } catch (err) {
      console.error("Failed to fetch PDFs", err);
    }
  };

  const onDrop = async (acceptedFiles) => {
    if (!title.trim()) {
      alert("Please enter a title for your notes");
      return;
    }
    const file = acceptedFiles[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file");
      return;
    }
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);
    setUploading(true);
    try {
      await axios.post(`${API_BASE}/pdf-notes/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: "Bearer dummy-token",
        },
      });
      setTitle("");
      fetchPdfs();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  });

  const deletePdf = async (id) => {
    if (window.confirm("Delete this note?")) {
      try {
        await axios.delete(`${API_BASE}/pdf-notes/${id}`, {
          headers: { Authorization: "Bearer dummy-token" },
        });
        if (selectedPdf?.id === id) setSelectedPdf(null);
        fetchPdfs();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => setNumPages(numPages);

  return (
    <div className="relative z-10 min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-600 mb-2">
          📚 My PDF Notes
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Upload your own SQL notes (PDF) – they will be stored securely and can
          be viewed anytime.
        </p>

        {/* Upload area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-8 p-6 rounded-2xl border-2 border-dashed transition ${
            isDragActive
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
              : "border-gray-300 dark:border-gray-700"
          }`}
          {...getRootProps()}
        >
          <input {...getInputProps()} />
          <div className="text-center">
            <div className="text-5xl mb-3">📄</div>
            <p className="text-lg font-medium">
              {isDragActive ? "Drop PDF here" : "Drag & drop your PDF notes"}
            </p>
            <p className="text-sm text-gray-500 mt-1">or click to select</p>
            <div className="mt-4">
              <input
                type="text"
                placeholder="Enter a title for this note"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 w-64"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            {uploading && (
              <div className="mt-2 text-blue-500">Uploading...</div>
            )}
          </div>
        </motion.div>

        {/* PDF List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <AnimatePresence>
            {pdfs.map((pdf) => (
              <motion.div
                key={pdf.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ y: -5 }}
                className={`rounded-xl shadow-md overflow-hidden cursor-pointer border transition ${
                  selectedPdf?.id === pdf.id ? "ring-2 ring-blue-500" : ""
                } ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
                onClick={() => {
                  setSelectedPdf(pdf);
                  setPageNumber(1);
                }}
              >
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg truncate flex-1">
                      {pdf.title}
                    </h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePdf(pdf.id);
                      }}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      🗑️
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(pdf.uploaded_at).toLocaleDateString()}
                  </p>
                  <div className="mt-2 text-blue-500 text-sm">
                    📄 PDF • Click to view
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* PDF Viewer */}
        <AnimatePresence>
          {selectedPdf && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className={`rounded-xl shadow-2xl p-4 ${darkMode ? "bg-gray-800" : "bg-white"}`}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">{selectedPdf.title}</h2>
                <button
                  onClick={() => setSelectedPdf(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  &times;
                </button>
              </div>
              <div className="flex justify-center">
                <Document
                  file={`${API_BASE}/pdf-notes/view/${selectedPdf.id}`}
                  onLoadSuccess={onDocumentLoadSuccess}
                  loading={
                    <div className="text-center py-10">Loading PDF...</div>
                  }
                  error={
                    <div className="text-center py-10 text-red-500">
                      Failed to load PDF
                    </div>
                  }
                >
                  <Page
                    pageNumber={pageNumber}
                    width={Math.min(window.innerWidth - 100, 800)}
                  />
                </Document>
              </div>
              {numPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-4">
                  <button
                    disabled={pageNumber <= 1}
                    onClick={() => setPageNumber(pageNumber - 1)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-sm">
                    Page {pageNumber} of {numPages}
                  </span>
                  <button
                    disabled={pageNumber >= numPages}
                    onClick={() => setPageNumber(pageNumber + 1)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
