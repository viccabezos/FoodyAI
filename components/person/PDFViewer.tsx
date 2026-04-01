'use client';

import { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface PDFViewerProps {
  fileId: Id<'_storage'>;
}

export function PDFViewer({ fileId }: PDFViewerProps) {
  const [showPreview, setShowPreview] = useState(false);
  const pdfUrl = useQuery(api.storage.getPDFUrl, { fileId });
  
  if (pdfUrl === undefined) {
    return (
      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
        📄 Loading PDF...
      </span>
    );
  }
  
  if (pdfUrl === null) {
    return (
      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
        📄 PDF not found
      </span>
    );
  }
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
          📄 PDF uploaded
        </span>
        
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="text-xs text-blue-600 hover:text-blue-800 underline"
        >
          {showPreview ? 'Hide' : 'View'}
        </button>
        
        <a
          href={pdfUrl}
          download
          className="text-xs text-blue-600 hover:text-blue-800 underline"
        >
          Download
        </a>
        
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 hover:text-blue-800 underline"
        >
          Open in new tab
        </a>
      </div>
      
      {showPreview && (
        <div className="mt-2 border rounded-lg overflow-hidden bg-gray-50">
          <iframe
            src={pdfUrl}
            className="w-full h-96"
            title="PDF Preview"
          />
        </div>
      )}
    </div>
  );
}
