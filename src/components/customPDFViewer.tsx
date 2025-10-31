import * as React from 'react';
import { Worker, Viewer } from '@react-pdf-viewer/core';
import { toolbarPlugin } from '@react-pdf-viewer/toolbar';
import { highlightPlugin, MessageIcon, Trigger } from '@react-pdf-viewer/highlight';
import { selectionModePlugin } from '@react-pdf-viewer/selection-mode';
import type { RenderHighlightTargetProps, RenderHighlightsProps } from '@react-pdf-viewer/highlight';

// Default styles from the library
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/toolbar/lib/styles/index.css';
import '@react-pdf-viewer/highlight/lib/styles/index.css';

// Custom styles
import '../pdf-viewer.css';

// Import our custom toolbar
import HighlightToolbar from './chat/HighlightToolbar';

interface CustomPDFViewerProps {
  fileUrl: string;
  documentName?: string;
  onHighlightAction?: (action: 'explain' | 'chat' | 'quiz' | 'flashcards', selectedText: string, documentContext: string) => void;
}

export default function CustomPDFViewer({ fileUrl, documentName, onHighlightAction }: CustomPDFViewerProps) {
  const [selectedText, setSelectedText] = React.useState('');
  const [toolbarPosition, setToolbarPosition] = React.useState<{ x: number; y: number } | null>(null);
  const [documentText, setDocumentText] = React.useState(''); // Store full document text for context

  const toolbarPluginInstance = toolbarPlugin();
  const { Toolbar } = toolbarPluginInstance;

  const selectionModePluginInstance = selectionModePlugin();

  // Highlight plugin with custom rendering
  const highlightPluginInstance = highlightPlugin({
    renderHighlightTarget: (props: RenderHighlightTargetProps) => {
      const { selectedText, selectionRegion } = props;

      if (!selectedText || selectedText.trim() === '') {
        return <></>;
      }

      // Calculate position for the toolbar
      const position = {
        x: selectionRegion.left + selectionRegion.width / 2,
        y: selectionRegion.top,
      };

      setSelectedText(selectedText);
      setToolbarPosition(position);

      return <></>;
    },
    renderHighlights: (props: RenderHighlightsProps) => <></>,
  });

  // Extract full document text when PDF is loaded
  const handleDocumentLoad = (e: any) => {
    // Get all text from the document
    const { doc } = e;
    const numPages = doc.numPages;
    
    const extractAllText = async () => {
      let fullText = '';
      for (let i = 1; i <= numPages; i++) {
        const page = await doc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n';
      }
      setDocumentText(fullText);
    };

    extractAllText();
  };

  const handleToolbarAction = (action: 'explain' | 'chat' | 'quiz' | 'flashcards') => {
    if (onHighlightAction && selectedText) {
      onHighlightAction(action, selectedText, documentText);
    }
    handleCloseToolbar();
  };

  const handleCloseToolbar = () => {
    setToolbarPosition(null);
    setSelectedText('');
    // Clear any text selection
    window.getSelection()?.removeAllRanges();
  };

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
          <Viewer 
            fileUrl={fileUrl} 
            plugins={[toolbarPluginInstance, highlightPluginInstance, selectionModePluginInstance]}
            onDocumentLoad={handleDocumentLoad}
          />
        </Worker>
      </div>

      {/* Floating Highlight Toolbar */}
      {toolbarPosition && selectedText && (
        <HighlightToolbar
          position={toolbarPosition}
          onAction={handleToolbarAction}
          onClose={handleCloseToolbar}
        />
      )}
    </div>
  );
}
