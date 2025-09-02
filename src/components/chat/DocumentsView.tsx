import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  MoreHorizontal,
  Eye,
  Download,
  Plus,
  Search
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
      name: 'ENGINEERING MATHEMATICS II - Matrices and Determinants.pdf',
      size: '2.4 MB',
      pages: '64 pages',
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Materials</h2>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Upload
          </Button>
        </div>
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search documents..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Documents List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className={`flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${
                selectedDocument === doc.name 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200'
              }`}
              onClick={() => onDocumentSelect(doc.name)}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    {doc.size && <span>{doc.size}</span>}
                    {doc.pages && <span>•</span>}
                    {doc.pages && <span>{doc.pages}</span>}
                    {doc.external && (
                      <>
                        <span>•</span>
                        <span className="text-blue-600">External</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-1 flex-shrink-0">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-center">
          <p className="text-sm text-gray-600">
            <span className="font-medium">{documents.length}</span> documents uploaded
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Total storage: 54.2 MB
          </p>
        </div>
      </div>
    </div>
  );
};

export default DocumentsView;