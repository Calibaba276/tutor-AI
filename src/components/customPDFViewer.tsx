import * as React from 'react';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import { toolbarPlugin } from '@react-pdf-viewer/toolbar';

// Default styles from the library
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/toolbar/lib/styles/index.css';

// Custom styles
import '../pdf-viewer.css';

interface CustomPDFViewerProps {
  fileUrl: string;
}

export default function CustomPDFViewer({ fileUrl }: CustomPDFViewerProps) {
  const toolbarPluginInstance = toolbarPlugin();
  const { Toolbar } = toolbarPluginInstance;

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Toolbar Section */}
      <div className="flex items-center justify-between px-6 py-2 bg-white shadow-sm border-b border-gray-200">
        <Toolbar>
          {(slots) => {
            const {
              ZoomOut,
              ZoomIn,
              CurrentPageInput,
              NumberOfPages,
              GoToPreviousPage,
              GoToNextPage,
              Download,
              Print,
            } = slots;
            return (
              <div className="flex items-center justify-between w-full">
                {/* Left: Navigation */}
                <div className="flex items-center gap-1">
                  <div className="flex items-center gap-1">
                    <GoToPreviousPage />
                    <GoToNextPage />
                  </div>
                  <div className="flex items-center gap-1 ml-3 text-sm text-gray-600">
                    <span className="text-gray-500">Page</span>
                    <CurrentPageInput />
                    <span className="text-gray-500">of</span>
                    <NumberOfPages />
                  </div>
                </div>

                {/* Center: Zoom Controls */}
                <div className="flex items-center gap-1">
                  <ZoomOut />
                  <ZoomIn />
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1">
                  <Print />
                  <Download />
                </div>
              </div>
            );
          }}
        </Toolbar>
      </div>

      {/* PDF Viewer Section */}
      <div className="flex-1 overflow-hidden">
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
          <Viewer fileUrl={fileUrl} plugins={[toolbarPluginInstance]} />
        </Worker>
      </div>
    </div>
  );
}
