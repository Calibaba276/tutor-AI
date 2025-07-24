import supabase from '@/lib/supaClient';
import { v4 as uuidv4 } from 'uuid';
import React, { useEffect, useState } from 'react';
import { Upload, X, FileText, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface UploadStepProps {
  onBack: () => void;
  onNext: () => void;
}

const UploadStep = ({ onBack, onNext }: UploadStepProps) => {
  const [uploadedFiles, setUploadedFiles] = useState([
    { 
      name: 'my-cv.pdf', 
      size: '80 KB of 120 KB', 
      status: 'uploading', 
      progress: 65 
    },
    { 
      name: 'google-certificate.pdf', 
      size: '94 KB of 94 KB', 
      status: 'completed', 
      progress: 100 
    }
  ]);

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(files => files.filter((_, i) => i !== index));
  };

  const [media, setMedia] = useState([]);

  async function uploadimage(e)
  {
    let file = e.target.files[0];

    const location = uuidv4() + "/" + file.name;
    
    const { data, error } = await supabase.storage
    .from('uploadedfiles')
    .upload(location, file);

    if (data) 
    {
      getMedia();
    }else
    {
      console.log(error);
    }
  }

  async function getMedia()
  {
    const { data, error } = await supabase.storage
    .from("uploadedfiles")
    .list("my files" + "/", {
      limit: 10,
      offset: 0,
      sortBy: {
        column: "name", order: "asc"
      }
    })

    if(data)
    {
      setMedia(data);
    }else
    {
      console.log(error);
    }
  }

  useEffect(() => {
  getMedia();
})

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

      <button className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center space-y-4 hover:border-gray-200 transition-colors group">
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto group-hover:bg-gray-50 transition-colors">
          <Upload className="w-6 h-6 text-gray-600" />
        </div>
        <div className="space-y-2">
          <p className="font-medium text-foreground">Choose a file or drag & drop it here.</p>
          <p className="text-sm text-muted-foreground">JPEG, PNG, PDF, and MP4 formats, up to 50 MB.</p>
        </div>
        <Button variant="outline" className="mt-4 group-hover:bg-gray-50 group-hover:border-gray-200 transition-colors">
          Browse File
        </Button>
      </button>

      <div className="space-y-3">
        {media.map((file, index) => (
          <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
            <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center">
              <FileText className="w-5 h-5 text-red-600" />
              <span className="absolute text-xs font-bold text-red-600 mt-4">PDF</span>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{file.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm text-muted-foreground">{file.size}</p>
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
              onClick={() => handleRemoveFile(index)}
              className="text-gray-400 hover:text-red-500"
            >
              {file.status === 'uploading' ? <X className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
            </Button>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center mt-12">
        <button
          onClick={onNext}
          className="h-12 w-48 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          tabIndex={0}
          aria-label="Next"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onNext(); }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default UploadStep;
