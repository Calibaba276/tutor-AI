import supabase from '@/lib/supaClient';
import { v4 as uuidv4 } from 'uuid';
import React, { useEffect, useState, useRef } from 'react';
import { Upload, X, FileText, Trash2, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface UploadStepProps {
  onBack: () => void;
  onNext: () => void;
  uploadedFiles: any[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<any[]>>;
}

const UploadStep = ({ onBack, onNext, uploadedFiles, setUploadedFiles }: UploadStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status and load existing files
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);
      
      // Load existing uploaded files from storage
      if (user) {
        await loadExistingFiles(user.id);
      }
    };
    checkAuth();
  }, []);

  // Function to load existing files from Supabase storage
  const loadExistingFiles = async (userId: string) => {
    try {
      const { data: fileList, error: listError } = await supabase.storage
        .from('uploadedfiles')
        .list(userId, { limit: 100, sortBy: { column: 'name', order: 'asc' } });

      if (listError) {
        console.error('Error loading existing files:', listError);
        return;
      }

      if (fileList && fileList.length > 0) {
        const existingFiles = await Promise.all(
          fileList.map(async (file) => {
            const userSpecificPath = `${userId}/${file.name}`;
            
            // Get signed URL for each file
            const { data: signedUrlData, error: signedUrlError } = await supabase.storage
              .from('uploadedfiles')
              .createSignedUrl(userSpecificPath, 3600);

            return {
              id: `existing-${file.name}`, // Use a different ID pattern for existing files
              name: file.name,
              originalName: file.name,
              size: (file as any).metadata?.size ?? 0,
              type: (file as any).metadata?.mimetype ?? 'application/octet-stream',
              status: 'completed',
              progress: 100,
              path: userSpecificPath,
              userSpecificPath: userSpecificPath,
              signedUrl: signedUrlError ? null : signedUrlData?.signedUrl
            };
          })
        );

        // Only show up to 5 files (the limit)
        const filesToShow = existingFiles.slice(0, 5);
        setUploadedFiles(filesToShow);
      }
    } catch (error) {
      console.error('Error loading existing files:', error);
    }
  };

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
    // Check authentication
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please sign in to upload files.",
        variant: "destructive",
      });
      return;
    }

    // Check if adding this file would exceed the limit
    if (uploadedFiles.length >= 5) {
      return; // Don't upload if limit already reached
    }
    
    // Check if file is already in the current uploadedFiles list (including existing ones)
    const existingInState = uploadedFiles.find(existingFile => existingFile.name === file.name);
    if (existingInState) {
      toast({
        title: "File already exists",
        description: `${file.name} is already in your uploaded files list.`,
        variant: "destructive",
      });
      return;
    }
    
    const fileId = uuidv4();
    // Remove sessionFolderId from the path, use only userId/filename
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;
    const userSpecificPath = userId ? `${userId}/${file.name}` : file.name;
    
    // Add file to state with uploading status
    const newFile = {
      id: fileId,
      name: file.name,
      originalName: file.name, // Store original filename for display
      size: file.size,
      type: file.type,
      status: 'uploading', 
      progress: 0,
      path: userSpecificPath,
      userSpecificPath: userSpecificPath // Set immediately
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

      // Upload file to Supabase storage with user-specific path
      const { data, error } = await supabase.storage
        .from('uploadedfiles')
        .upload(userSpecificPath, file, {
          cacheControl: '3600',
          upsert: false
        });

      clearInterval(progressInterval);

      if (error) {
        console.error('Supabase upload error:', error);
        throw error;
      }

      // Get the signed URL for the uploaded file (more secure for authenticated users)
      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from('uploadedfiles')
        .createSignedUrl(userSpecificPath, 3600); // 1 hour expiry

      if (signedUrlError) {
        console.error('Error creating signed URL:', signedUrlError);
      }

      // Update file status to completed with signed URL and user-specific path
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === fileId 
            ? { 
                ...f, 
                status: 'completed', 
                progress: 100,
                signedUrl: signedUrlData?.signedUrl,
                userSpecificPath: userSpecificPath
              }
            : f
        )
      );

      // Trigger background processing directly via Edge Function (no documents table dependency)
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Fetch a fresh JWT and pass it explicitly to the Edge Function
          const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
          const accessToken = sessionData?.session?.access_token;
          if (sessErr || !accessToken) {
            console.error('No access token for function call:', sessErr);
            toast({
              title: 'Processing failed',
              description: 'Missing auth token.',
              variant: 'destructive'
            });
            return;
          }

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
            // Try to read raw error body from the function for better diagnostics
            // @ts-ignore - supabase-js exposes context on FunctionsHttpError
            const raw = await fnError?.context?.text?.();
            if (raw) console.error('process-documents raw error:', raw);
            console.error('process-documents error:', fnError);
            toast({
              title: 'Processing failed',
              description: typeof fnError.message === 'string' ? fnError.message : 'Edge function returned an error.',
              variant: 'destructive'
            });
          } else if (fnData?.error) {
            console.error('process-documents returned error:', fnData.error);
            toast({
              title: 'Processing failed',
              description: String(fnData.error),
              variant: 'destructive'
            });
          }
        }
      } catch (processErr: any) {
        console.log('Process-documents call failed:', processErr);
        toast({
          title: 'Processing failed',
          description: processErr?.message || 'Could not start background processing.',
          variant: 'destructive'
        });
      }

      toast({
        title: "File uploaded successfully",
        description: `${file.name} has been uploaded to your storage.`,
      });

    } catch (error: any) {
      console.error('Upload error:', error);
      
      // Remove failed upload from state
      setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
      
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload file. Please check your storage permissions.",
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
      // Delete from Supabase storage (for both new uploads and existing files)
      if (fileToRemove.status === 'completed') {
        // Use the userSpecificPath directly
        const { error } = await supabase.storage
          .from('uploadedfiles')
          .remove([fileToRemove.userSpecificPath]);
        
        if (error) {
          console.error('Supabase delete error:', error);
          throw error;
        }
      }

      // Remove from state
      setUploadedFiles(prev => prev.filter(f => f.id !== fileToRemove.id));
      
      toast({
        title: "File deleted",
        description: `${fileToRemove.name} has been deleted from storage.`,
      });

    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete file from storage.",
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

      <div className="flex flex-row justify-center items-center gap-12 mt-12">
        {(() => {
          const hasCompletedFile = uploadedFiles.some(file => file.status === 'completed');
          const isEnabled = hasCompletedFile;

          return (
            <>
              <button
                type="button"
                onClick={onBack}
                className="h-10 w-28 py-2 rounded-md bg-gradient-to-r from-gray-100 to-blue-50 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2 border border-blue-200 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                tabIndex={0}
                aria-label="Back"
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onBack(); }}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                <span className="tracking-wide">Back</span>
              </button>

              <button
                onClick={onNext}
                disabled={!isEnabled}
                className={`h-12 w-48 py-3 rounded-md font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${isEnabled ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-400 cursor-not-allowed'}`}
                tabIndex={0}
                aria-label="Next"
                onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && isEnabled) onNext(); }}
              >
                Next
              </button>
            </>
          );
        })()}
      </div>
    </div>
  );
};

export default UploadStep;
