import React from 'react';
import { Button } from '@/components/ui/button';
import { FileText, Plus } from 'lucide-react';

interface Document {
  id: string;
  name: string;
  size: string;
  pages: number;
  type: 'PDF' | 'Word' | 'Text' | 'Link';
  external: boolean;
}

interface DocumentsViewProps {
  selectedDocument: string | null;
  onDocumentSelect: (documentName: string) => void;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ selectedDocument, onDocumentSelect }) => {
  const documents: Document[] = [
    { id: '1', name: 'Matrices and Determinants.pdf', size: '2.5 MB', pages: 45, type: 'PDF', external: false },
    { id: '2', name: 'Linear Algebra Notes.docx', size: '1.8 MB', pages: 32, type: 'Word', external: false },
    { id: '3', name: 'Study Guide.txt', size: '120 KB', pages: 8, type: 'Text', external: false },
  ];

  const selectedDoc = documents.find(doc => doc.name === selectedDocument);

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="font-semibold">Matrices and Determinants</h2>
        <p className="text-sm text-muted-foreground mt-1">GEC220 • Engineering Mathematics II</p>
      </div>
      
      {/* Document Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedDoc?.name === 'Matrices and Determinants.pdf' ? (
          <div className="max-w-none">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">GEC220</h1>
              <h2 className="text-xl mb-1">2023/2024 Academic Session</h2>
              <h2 className="text-xl mb-1">ENGINEERING MATHEMATICS II</h2>
              <h2 className="text-xl mb-1">3 UNITS COURSE</h2>
              <h2 className="text-xl mb-4">MODULE III</h2>
              <h1 className="text-2xl font-bold mb-4">Matrices and Determinants</h1>
              <h2 className="text-xl mb-8">BY</h2>
              <h2 className="text-xl font-bold">ENGR. AKINYEMI A.F.</h2>
            </div>
            
            <div className="prose max-w-none">
              <p className="text-justify leading-relaxed">
                <strong>Matrices and Determinants-</strong> Solution of a system of linear 
                equations by determinants. Linear dependence and independence, 
                rank of a matrix. General system of linear equations, existence and 
                solution properties. Gaussian elimination. Matrix inverse by
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="font-medium mb-2">Select a document to view</h3>
              <p className="text-sm">Choose from the documents in your space</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Document List */}
      <div className="border-t p-4">
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => onDocumentSelect(doc.name)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedDocument === doc.name
                  ? 'bg-primary/10 border-primary/20'
                  : 'bg-muted/50 border-border hover:bg-muted'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-muted rounded flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{doc.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {doc.size} • {doc.pages} pages
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <Button className="w-full mt-4" variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Add Document
        </Button>
      </div>
    </div>
  );
};

export default DocumentsView;