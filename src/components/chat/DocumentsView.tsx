import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  MoreHorizontal,
  Eye,
  Download
} from 'lucide-react';

interface Document {
  id: number;
  name: string;
  size?: string;
  pages?: string;
  type: string;
  external?: boolean;
}

interface DocumentsViewProps {
  selectedDocument: string | null;
  onDocumentSelect: (documentName: string) => void;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ selectedDocument, onDocumentSelect }) => {
  const documents: Document[] = [
    {
      id: 1,
      name: 'Advanced Calculus.pdf',
      size: '2.4 MB',
      pages: '156 pages',
      type: 'pdf'
    },
    {
      id: 2,
      name: 'Formula Sheet.png',
      size: '1.2 MB',
      pages: '1 pages',
      type: 'image'
    },
    {
      id: 3,
      name: 'Lecture 5 - Derivatives',
      size: '45.6 MB',
      pages: '12:34',
      type: 'video'
    },
    {
      id: 4,
      name: 'Khan Academy - Limits',
      external: true,
      type: 'link'
    },
    {
      id: 5,
      name: 'Practice Problems.pdf',
      size: '890 KB',
      pages: '24 pages',
      type: 'pdf'
    }
  ];

  return (
    <div className="flex-1 flex">
      {/* Documents Panel */}
      <div className="w-1/2 border-r border-gray-200 bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Your Materials</h2>
            <span className="text-sm text-gray-500">5 documents uploaded</span>
          </div>

          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => onDocumentSelect(doc.name)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{doc.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      {doc.size && <span>{doc.size}</span>}
                      {doc.pages && <span>{doc.pages}</span>}
                      {doc.external && (
                        <>
                          <span>External</span>
                          <span>Web</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Document Preview */}
      <div className="w-1/2 bg-gray-50 flex flex-col">
        {selectedDocument ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Advanced Calculus.pdf</h3>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <div className="text-gray-400 mb-4">
                <FileText className="w-16 h-16 mx-auto" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">Document Preview</h4>
              <p className="text-gray-600 mb-6">PDF content will be displayed here</p>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                Open Full View
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Document</h3>
              <p className="text-gray-600">Choose a document from the list to preview it here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsView;