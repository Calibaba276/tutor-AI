import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  MoreHorizontal,
  Eye,
  Download,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowLeft,
  Upload
} from 'lucide-react';
import supabase from '@/lib/supaClient';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface StoredDocumentItem {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string | null;
  path: string; // userId/filename
}

interface DocumentsViewProps {
  selectedDocument: string | null;
  onDocumentSelect: (documentName: string) => void;
}

const DocumentsView: React.FC<DocumentsViewProps> = ({ selectedDocument, onDocumentSelect }) => {
  const [documents, setDocuments] = useState<StoredDocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [previewDoc, setPreviewDoc] = useState<StoredDocumentItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [viewerMode, setViewerMode] = useState<boolean>(false);
  const [viewerDoc, setViewerDoc] = useState<StoredDocumentItem | null>(null);
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [isViewerLoading, setIsViewerLoading] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes <= 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
    const value = bytes / Math.pow(k, i);
    return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${sizes[i]}`;
  };

  const totalSizeBytes = useMemo(() => {
    return documents.reduce((sum, doc) => sum + (doc.sizeBytes || 0), 0);
  }, [documents]);

  const formattedTotalSize = useMemo(() => formatFileSize(totalSizeBytes), [totalSizeBytes]);

  const filteredDocuments = useMemo(() => {
    if (!searchQuery.trim()) return documents;
    const q = searchQuery.toLowerCase();
    return documents.filter((d) => d.name.toLowerCase().includes(q));
  }, [documents, searchQuery]);

  useEffect(() => {
    const loadUserDocuments = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const { data: userData } = await supabase.auth.getUser();
        const userId = userData.user?.id;
        if (!userId) {
          setDocuments([]);
          setIsLoading(false);
          return;
        }

        const { data: fileList, error: listError } = await supabase.storage
          .from('uploadedfiles')
          .list(userId, { limit: 100, sortBy: { column: 'name', order: 'asc' } });

        if (listError) {
          throw listError;
        }

        const mapped: StoredDocumentItem[] = (fileList || []).map((f) => ({
          id: `${userId}/${f.name}`,
          name: f.name,
          sizeBytes: (f as any).metadata?.size ?? 0,
          mimeType: (f as any).metadata?.mimetype ?? null,
          path: `${userId}/${f.name}`,
        }));

        setDocuments(mapped);
      } catch (err: any) {
        console.error('Failed to load documents:', err);
        setErrorMessage(err?.message || 'Failed to load your documents.');
      } finally {
        setIsLoading(false);
      }
    };

    loadUserDocuments();
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      for (const file of Array.from(files)) {
        const userSpecificPath = `${userId}/${file.name}`;
        
        // Check if file already exists
        const { data: existingFiles } = await supabase.storage
          .from('uploadedfiles')
          .list(userId, { search: file.name });
        
        if (existingFiles && existingFiles.some(f => f.name === file.name)) {
          console.log(`File ${file.name} already exists, skipping...`);
          continue;
        }

        // Upload file
        const { error: uploadError } = await supabase.storage
          .from('uploadedfiles')
          .upload(userSpecificPath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error(`Error uploading ${file.name}:`, uploadError);
          continue;
        }

        // Add to documents list
        const newDoc: StoredDocumentItem = {
          id: userSpecificPath,
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type,
          path: userSpecificPath,
        };

        setDocuments(prev => [...prev, newDoc]);

        // After successful upload, trigger processing via Edge Function (consistent with UploadStep)
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
            const accessToken = sessionData?.session?.access_token;
            if (sessErr || !accessToken) {
              console.error('No access token for function call:', sessErr);
            } else {
              const payload = {
                user_id: user.id,
                file_name: file.name,
                file_type: file.type,
                file_size: file.size,
                storage_path: userSpecificPath
              };

              const { data: fnData, error: fnError } = await supabase.functions.invoke('process-documents', {
                body: payload,
                headers: {
                  Authorization: `Bearer ${accessToken}`
                }
              });

              if (fnError) {
                try {
                  console.error('process-documents function error:', fnError);
                } catch {}
              }
            }
          }
        } catch (ingestionError) {
          console.log('Ingestion triggered (may process in background):', ingestionError);
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      setErrorMessage('Failed to upload files. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset input
      if (event.target) {
        event.target.value = '';
      }
    }
  };

  const handleView = async (doc: StoredDocumentItem) => {
    try {
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .createSignedUrl(doc.path, 60 * 30); // 30 minutes
      if (error) throw error;
      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank');
      }
    } catch (err) {
      console.error('View file error:', err);
    }
  };

  const handleDownload = async (doc: StoredDocumentItem) => {
    try {
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .createSignedUrl(doc.path, 60 * 30);
      if (error) throw error;
      if (data?.signedUrl) {
        const link = document.createElement('a');
        link.href = data.signedUrl;
        link.download = doc.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Download file error:', err);
    }
  };

  const determineType = (doc: StoredDocumentItem): 'image' | 'pdf' | 'video' | 'other' => {
    const mime = doc.mimeType || '';
    if (mime.startsWith('image/')) return 'image';
    if (mime === 'application/pdf' || doc.name.toLowerCase().endsWith('.pdf')) return 'pdf';
    if (mime.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(doc.name)) return 'video';
    return 'other';
  };

  const openPreview = async (doc: StoredDocumentItem) => {
    try {
      setIsPreviewLoading(true);
      setPreviewDoc(doc);
      setPreviewUrl(null);
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .createSignedUrl(doc.path, 60 * 30);
      if (error) throw error;
      setPreviewUrl(data?.signedUrl || null);
    } catch (err) {
      console.error('Preview error:', err);
      setPreviewUrl(null);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const closePreview = () => {
    setPreviewDoc(null);
    setPreviewUrl(null);
  };

  const openViewer = async (doc: StoredDocumentItem) => {
    try {
      setIsViewerLoading(true);
      setViewerDoc(doc);
      setViewerUrl(null);
      setViewerMode(true);
      
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .createSignedUrl(doc.path, 60 * 30);
      if (error) throw error;
      setViewerUrl(data?.signedUrl || null);
    } catch (err) {
      console.error('Viewer error:', err);
      setViewerUrl(null);
    } finally {
      setIsViewerLoading(false);
    }
  };

  const closeViewer = () => {
    setViewerMode(false);
    setViewerDoc(null);
    setViewerUrl(null);
  };

  const handleDelete = async (doc: StoredDocumentItem) => {
    try {
      const { error } = await supabase.storage
        .from('uploadedfiles')
        .remove([doc.path]);
      if (error) throw error;
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      if (selectedDocument === doc.name) {
        onDocumentSelect('');
      }
    } catch (err) {
      console.error('Delete file error:', err);
    }
  };

  const startInlineRename = (doc: StoredDocumentItem) => {
    setEditingId(doc.id);
    setEditingValue(doc.name);
  };

  const cancelInlineRename = () => {
    setEditingId(null);
    setEditingValue('');
  };

  const confirmInlineRename = async (doc: StoredDocumentItem) => {
    const currentName = doc.name;
    const trimmed = editingValue.trim();
    if (!trimmed || trimmed === currentName) {
      cancelInlineRename();
      return;
    }

    const originalExt = currentName.includes('.') ? currentName.split('.').pop() || '' : '';
    const hasExt = trimmed.includes('.');
    const newName = hasExt ? trimmed : (originalExt ? `${trimmed}.${originalExt}` : trimmed);

    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return;

      const newPath = `${userId}/${newName}`;
      if (newPath === doc.path) {
        cancelInlineRename();
        return;
      }

      const { error } = await supabase.storage
        .from('uploadedfiles')
        .move(doc.path, newPath);
      if (error) throw error;

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === doc.id
            ? { ...d, id: newPath, name: newName, path: newPath }
            : d
        )
      );
      if (selectedDocument === doc.name) {
        onDocumentSelect(newName);
      }
    } catch (err) {
      console.error('Rename file error:', err);
    } finally {
      cancelInlineRename();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Full Pane Viewer */}
      {viewerMode && viewerDoc && (
        <div className="h-full flex flex-col bg-white">
          {/* Viewer Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={closeViewer}
                className="h-8 px-3 flex items-center space-x-2 hover:bg-gray-200"
                aria-label="Back to documents"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-gray-900 truncate">{viewerDoc.name}</h2>
                <p className="text-sm text-gray-500">
                  {formatFileSize(viewerDoc.sizeBytes)} • {viewerDoc.mimeType || 'Unknown type'}
                </p>
              </div>
            </div>

          </div>

          {/* Viewer Content */}
          <div className="flex-1 overflow-hidden p-4">
            {isViewerLoading && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading document...</p>
                </div>
              </div>
            )}
            {!isViewerLoading && viewerUrl && (
              <div className="h-full w-full">
                {(() => {
                  const t = determineType(viewerDoc);
                  if (t === 'image') {
                    return (
                      <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden">
                        <img 
                          src={viewerUrl} 
                          alt={viewerDoc.name} 
                          className="max-h-full max-w-full object-contain" 
                        />
                      </div>
                    );
                  }
                  if (t === 'pdf') {
                    return (
                      <div className="h-full w-full bg-gray-100 rounded-lg overflow-hidden">
                        <iframe 
                          title={viewerDoc.name} 
                          src={viewerUrl} 
                          className="w-full h-full border-0" 
                        />
                      </div>
                    );
                  }
                  if (t === 'video') {
                    return (
                      <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden">
                        <video 
                          src={viewerUrl} 
                          controls 
                          className="max-h-full max-w-full" 
                        />
                      </div>
                    );
                  }
                  return (
                    <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg">
                      <div className="text-center p-8">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Preview not available</h3>
                        <p className="text-gray-600 mb-4">This file type cannot be previewed in the viewer.</p>
                        <Button 
                          onClick={() => window.open(viewerUrl, '_blank')}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Open in New Tab
                        </Button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
            {!isViewerLoading && !viewerUrl && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Failed to load document</p>
                  <Button 
                    variant="outline" 
                    onClick={closeViewer}
                    className="mt-4"
                  >
                    Go Back
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Documents List (only show when not in viewer mode) */}
      {!viewerMode && (
        <>
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Your Materials</h2>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="h-8 px-3 text-sm"
                variant="outline"
              >
                {isUploading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
            </div>
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search documents..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search documents"
              />
            </div>
          </div>

          {/* Inline Viewer */}
          {previewDoc && (
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <div className="min-w-0">
                  <p className="text-sm text-gray-600 truncate">Viewing</p>
                  <h3 className="font-medium text-gray-900 truncate">{previewDoc.name}</h3>
                </div>
                <Button variant="outline" size="sm" className="h-8" onClick={closePreview}>
                  Close
                </Button>
              </div>
              <div className="w-full border rounded-md bg-white overflow-hidden">
                {isPreviewLoading && (
                  <div className="p-8 text-sm text-gray-500">Loading preview...</div>
                )}
                {!isPreviewLoading && previewUrl && (
                  (() => {
                    const t = determineType(previewDoc);
                    if (t === 'image') {
                      return <img src={previewUrl} alt={previewDoc.name} className="max-h-96 w-full object-contain" />;
                    }
                    if (t === 'pdf') {
                      return <iframe title={previewDoc.name} src={previewUrl} className="w-full h-96" />;
                    }
                    if (t === 'video') {
                      return <video src={previewUrl} controls className="w-full max-h-96" />;
                    }
                    return (
                      <div className="p-4 text-sm text-gray-600">
                        Preview not available. <a href={previewUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline">Open in new tab</a>.
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          )}

          {/* Documents List */}
          <div className="flex-1 overflow-y-auto p-4">
            {isLoading && (
              <div className="text-sm text-gray-500">Loading your documents...</div>
            )}
            {errorMessage && !isLoading && (
              <div className="text-sm text-red-600">{errorMessage}</div>
            )}
            {!isLoading && !errorMessage && (
            <div className="space-y-3">
              {filteredDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className={`flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedDocument === doc.name 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200'
                  }`}
                  onClick={() => {
                    if (editingId) return;
                    onDocumentSelect(doc.name);
                  }}
                  onDoubleClick={() => openViewer(doc)}
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {editingId === doc.id ? (
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              confirmInlineRename(doc);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              cancelInlineRename();
                            }
                          }}
                          onBlur={() => confirmInlineRename(doc)}
                          autoFocus
                          className="w-full px-2 py-1 border-2 border-blue-400 rounded outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          aria-label={`Rename ${doc.name}`}
                        />
                      ) : (
                        <h3 className="font-medium text-gray-900 truncate">{doc.name}</h3>
                      )}
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <span>{formatFileSize(doc.sizeBytes)}</span>
                        {doc.mimeType && <>
                          <span>•</span>
                          <span className="uppercase">{doc.mimeType.split('/')[1] || doc.mimeType}</span>
                        </>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 flex-shrink-0">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => { e.stopPropagation(); openViewer(doc); }} aria-label={`View ${doc.name}`}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => { e.stopPropagation(); handleDownload(doc); }} aria-label={`Download ${doc.name}`}>
                      <Download className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" aria-label={`More options for ${doc.name}`} onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 p-1" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem
                          onClick={() => startInlineRename(doc)}
                          className="group flex items-center gap-2 text-gray-700 focus:bg-gray-100 data-[highlighted]:bg-blue-50 data-[highlighted]:text-blue-600 data-[highlighted]:font-semibold"
                        >
                          <Pencil className="w-4 h-4 text-gray-500 group-data-[highlighted]:text-blue-600" />
                          <span>Rename</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(doc)}
                          className="group flex items-center gap-2 text-gray-700 focus:bg-gray-100 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-600 data-[highlighted]:font-semibold"
                        >
                          <Trash2 className="w-4 h-4 text-red-600 group-data-[highlighted]:text-red-600" />
                          <span className="text-red-600">Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
              {filteredDocuments.length === 0 && (
                <div className="text-sm text-gray-500">No documents found.</div>
              )}
            </div>
            )}
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.doc,.docx,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileUpload}
            className="hidden"
          />
        </>
      )}
    </div>
  );
};

export default DocumentsView;