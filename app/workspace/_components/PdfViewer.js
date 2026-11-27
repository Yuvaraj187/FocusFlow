import React from 'react'
import { Loader2 } from 'lucide-react'

function PdfViewer({fileUrl}) {
  if (!fileUrl) {
    return (
      <div className="h-[100vh] flex flex-col items-center justify-center bg-gray-50/50 rounded-2xl border border-gray-200">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
        <p className="text-sm text-gray-500 font-medium">Loading PDF document...</p>
      </div>
    );
  }

  return (
    <div>
      <iframe src={fileUrl + "#toolbar=0"} height="100vh" width="100%" className="h-[100vh]" />
    </div>
  );
}

export default PdfViewer