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
    <div className="flex flex-col h-full bg-background">
      {/* Document Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Documents</h2>
          <span className="text-sm text-muted-foreground">5 files</span>
        </div>
      </div>

      {/* Document Content */}
      <div className="flex-1 overflow-hidden">
        {selectedDocument || true ? (
          <div className="h-full bg-background p-6">
            {/* Document Title */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold mb-2">GEC220</h1>
              <p className="text-lg mb-1">2023/2024 Academic Session</p>
              <p className="text-lg font-semibold mb-1">ENGINEERING MATHEMATICS II</p>
              <p className="text-lg mb-1">3 UNITS COURSE</p>
              <p className="text-lg mb-1">MODULE III</p>
              <p className="text-xl font-bold mb-2">Matrices and Determinants</p>
              <p className="text-lg mb-4">BY</p>
              <p className="text-lg font-semibold">ENGR. AKINYEMI A.F.</p>
            </div>

            {/* Document Content */}
            <div className="prose max-w-none">
              <p className="text-justify leading-relaxed">
                <strong>Matrices and Determinants-</strong> Solution of a system of linear 
                equations by determinants. Linear dependence and independence, 
                rank of a matrix. General system of linear equations, existence and 
                solution properties. Gaussian elimination. Matrix inverse by
              </p>
            </div>

            {/* Navigation */}
            <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
              <span>1 / 64</span>
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm">Page fit</Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Select a Document</h3>
              <p className="text-muted-foreground">Choose a document from the list to preview it here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsView;