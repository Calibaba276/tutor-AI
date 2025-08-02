import supabase from '@/lib/supaClient';
import genAI from '@/lib/geminiCall'
import { v4 as uuidv4 } from 'uuid';
import React, { useEffect, useState, useRef } from 'react';
import { Upload, X, FileText, Trash2, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface UploadStepProps {
  onBack: () => void;
  onNext: () => void;
}

const UploadStep = ({ onBack, onNext }: UploadStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const sessionFolderId = uuidv4(); // Generate single folder ID for this session

  // Show error when files exceed limit
  useEffect(() => {
    if (uploadedFiles.length > 5) {
      toast({
        title: "Maximum files reached",
        description: "You can upload a maximum of 5 files.",
        variant: "destructive",
      });
    }
  }, [uploadedFiles.length, toast]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string, fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="w-5 h-5 text-blue-600" />;
    }
    return <FileText className="w-5 h-5 text-red-600" />;
  };

  const getFileTypeLabel = (fileName: string, fileType: string) => {
    if (fileType.startsWith('image/')) {
      return 'IMG';
    }
    const extension = fileName.split('.').pop()?.toUpperCase();
    return extension || 'FILE';
  };

  const handleFileUpload = async (file: File) => {
    // Check if adding this file would exceed the limit
    if (uploadedFiles.length >= 5) {
      return; // Don't upload if limit already reached
    }
    
    const fileId = uuidv4();
    const fileName = `${sessionFolderId}/${file.name}`;
    
    // Add file to state with uploading status
    const newFile = {
      id: fileId,
      name: file.name,
      originalName: file.name, // Store original filename for display
      size: file.size,
      type: file.type,
      status: 'uploading', 
      progress: 0,
      path: fileName
    };
    
    setUploadedFiles(prev => [...prev, newFile]);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadedFiles(prev => 
          prev.map(f => {
            if (f.id === fileId && f.progress < 90) {
              return { ...f, progress: f.progress + 10 };
            }
            return f;
          })
        );
      }, 100);

      // Upload file to Supabase
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .upload(fileName, file);

      clearInterval(progressInterval);

      if (error) {
        throw error;
      }

      // Update file status to completed
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === fileId 
            ? { ...f, status: 'completed', progress: 100 }
            : f
        )
      );

      toast({
        title: "File uploaded successfully",
        description: `${file.name} has been uploaded.`,
      });

    } catch (error: any) {
      console.error('Upload error:', error);
      
      // Remove failed upload from state
      setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
      
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload file.",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (uploadedFiles.length >= 5) {
      return; // Don't process if limit reached
    }
    
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(handleFileUpload);
    }
    // Reset input value
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    
    if (uploadedFiles.length >= 5) {
      return; // Don't process if limit reached
    }
    
    const files = event.dataTransfer.files;
    if (files) {
      Array.from(files).forEach(handleFileUpload);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleRemoveFile = async (fileToRemove: any) => {
    try {
      // Delete from Supabase storage
      if (fileToRemove.status === 'completed') {
        const { error } = await supabase.storage
          .from('uploadedfiles')
          .remove([fileToRemove.path]);
        
        if (error) {
          throw error;
        }
      }

      // Remove from state
      setUploadedFiles(prev => prev.filter(f => f.id !== fileToRemove.id));
      
      toast({
        title: "File deleted",
        description: `${fileToRemove.name} has been deleted.`,
      });

    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete file.",
        variant: "destructive",
      });
    }
  };

  const openFileDialog = () => {
    if (uploadedFiles.length >= 5) {
      return; // Don't open dialog if limit reached
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            
            <Upload className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Upload files</h2>
            <p className="text-sm text-muted-foreground">Select and upload the files of your choice</p>
          </div>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt"
      />

      <div 
        className={`w-full border-2 border-dashed rounded-lg p-8 text-center space-y-4 transition-colors cursor-pointer ${
          isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-200'
        } group`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={openFileDialog}
      >
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto group-hover:bg-gray-50 transition-colors">
          <Upload className="w-6 h-6 text-gray-600" />
        </div>
        <div className="space-y-2">
          <p className="font-medium text-foreground">Choose a file or drag & drop it here.</p>
          <p className="text-sm text-muted-foreground">JPEG, PNG, PDF, and MP4 formats, up to 50 MB.</p>
        </div>
        <Button variant="outline" className="mt-4 group-hover:bg-gray-50 group-hover:border-gray-200 transition-colors" onClick={(e) => {e.stopPropagation(); openFileDialog();}}>
          Browse File
        </Button>
      </div>

      {uploadedFiles.length > 0 && (
      <div className="space-y-3">
        {uploadedFiles.map((file, index) => (
            <div key={file.id} className="flex items-center gap-3 p-3 border rounded-lg">
              <div className={`w-10 h-10 rounded flex items-center justify-center relative ${
                file.type?.startsWith('image/') ? 'bg-blue-100' : 'bg-red-100'
              }`}>
                {getFileIcon(file.name, file.type || '')}
                <span className={`absolute text-xs font-bold mt-4 ${
                  file.type?.startsWith('image/') ? 'text-blue-600' : 'text-red-600'
                }`}>
                  {getFileTypeLabel(file.name, file.type || '')}
                </span>
            </div>
            
            <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{file.originalName || file.name}</p>
              <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                {file.status === 'uploading' && (
                  <>
                    <span className="text-sm text-blue-600">Uploading...</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5 max-w-24">
                      <div 
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                        style={{ width: `${file.progress}%` }}
                      ></div>
                    </div>
                  </>
                )}
                {file.status === 'completed' && (
                  <span className="text-sm text-green-600 flex items-center gap-1">
                    ✓ Completed
                  </span>
                )}
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              size="icon"
                onClick={() => handleRemoveFile(file)}
              className="text-gray-400 hover:text-red-500"
            >
              {file.status === 'uploading' ? <X className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
            </Button>
          </div>
        ))}
      </div>
      )}

      <div className="flex justify-center items-center mt-12">
        {(() => {
          // Check if all uploaded files are completely finished uploading
          const hasFiles = uploadedFiles.length > 0;
          const allFilesCompleted = uploadedFiles.every(file => file.status === 'completed');
          const withinLimit = uploadedFiles.length <= 5;
          
          // Button is only enabled when there are files AND all are completed AND within limit
          const isEnabled = hasFiles && allFilesCompleted && withinLimit;
          
          return (
            <button
              onClick={onNext}
              disabled={!isEnabled}
              className={`h-12 w-48 py-3 rounded-md font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isEnabled
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-400 text-gray-600 cursor-not-allowed' 
              }`}
              tabIndex={0}
              aria-label="Next"
              onKeyDown={e => { 
                if ((e.key === 'Enter' || e.key === ' ') && isEnabled) {
                  onNext(); 
                }
              }}
            >
              Next
            </button>
          );
        })()}
      </div>
    </div>
  );
};

export default UploadStep;
