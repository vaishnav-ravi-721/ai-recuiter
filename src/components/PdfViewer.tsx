import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const PdfViewer = ({ url }: { url: string }) => {
  const [numPages, setNumPages] = useState<number>();

  return (
    <div className="w-full flex justify-center bg-gray-100 dark:bg-neutral-900 rounded-lg overflow-auto h-[600px] p-4">
      <Document
        file={url}
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
        loading={<div className="text-gray-500">Loading PDF...</div>}
        error={<div className="text-red-500">Failed to load PDF.</div>}
      >
        {Array.from(new Array(numPages || 0), (el, index) => (
          <div key={`page_${index + 1}`} className="mb-4 shadow-md flex justify-center">
            <Page
              pageNumber={index + 1}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              width={700}
            />
          </div>
        ))}
      </Document>
    </div>
  );
};
