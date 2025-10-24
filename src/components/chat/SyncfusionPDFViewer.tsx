import React, { useRef, useEffect, useState } from 'react';
import { 
  PdfViewerComponent, 
  Toolbar, 
  Magnification, 
  Navigation, 
  LinkAnnotation, 
  BookmarkView, 
  ThumbnailView, 
  Print, 
  TextSelection, 
  TextSearch, 
  Annotation, 
  FormFields, 
  FormDesigner,
  PageOrganizer,
  Inject
} from '@syncfusion/ej2-react-pdfviewer';

interface SyncfusionPDFViewerProps {
  documentUrl: string;
  documentName: string;
  height?: string;
  width?: string;
}

const SyncfusionPDFViewer: React.FC<SyncfusionPDFViewerProps> = ({
  documentUrl,
  documentName,
  height = '100%',
  width = '100%'
}) => {
  const viewerRef = useRef<PdfViewerComponent>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (viewerRef.current && documentUrl) {
      console.log('Loading PDF:', documentUrl);
      setIsLoading(true);
      setError(null);
      
      // Add event listeners
      if (viewerRef.current) {
        viewerRef.current.documentLoad = () => {
          console.log('PDF loaded successfully');
          setIsLoading(false);
        };
        
        viewerRef.current.documentLoadFailed = (args: any) => {
          console.error('PDF load failed:', args);
          setError('Failed to load PDF document');
          setIsLoading(false);
        };
      }
      
      // Load the document with a slight delay
      setTimeout(() => {
        try {
          viewerRef.current?.load(documentUrl, null);
        } catch (err) {
          console.error('Error loading PDF:', err);
          setError('Error loading PDF');
          setIsLoading(false);
        }
      }, 500);
    }
  }, [documentUrl]);

  if (error) {
    return (
      <div 
        style={{ height, width }}
        className="flex items-center justify-center bg-gray-50 border border-gray-200 rounded-lg"
      >
        <div className="text-center p-8">
          <div className="text-red-500 text-lg mb-2">⚠️</div>
          <p className="text-gray-600 mb-2">Failed to load PDF</p>
          <p className="text-sm text-gray-500">{error}</p>
          <p className="text-xs text-gray-400 mt-2">URL: {documentUrl}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      style={{ height, width }}
      className="syncfusion-pdf-viewer-container relative"
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading PDF...</p>
          </div>
        </div>
      )}
      
      <PdfViewerComponent
        ref={viewerRef}
        id={`syncfusion-pdf-viewer-${Math.random().toString(36).substr(2, 9)}`}
        documentPath={documentUrl}
        serviceUrl="https://services.syncfusion.com/react/production/api/pdfviewer"
        style={{ height: '100%', width: '100%' }}
      >
        <Inject services={[
          Toolbar,
          Magnification,
          Navigation,
          LinkAnnotation,
          BookmarkView,
          ThumbnailView,
          Print,
          TextSelection,
          TextSearch,
          Annotation,
          FormFields,
          FormDesigner,
          PageOrganizer
        ]} />
      </PdfViewerComponent>
    </div>
  );
};

export default SyncfusionPDFViewer;