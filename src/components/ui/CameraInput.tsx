import React, { useState, useRef, useCallback } from 'react';
import { Camera, X, Upload, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/utils';

interface CameraInputProps {
  onImageCapture: (imageData: string) => void;
  existingImage?: string;
  label?: string;
}

export const CameraInput: React.FC<CameraInputProps> = ({
  onImageCapture,
  existingImage,
  label = 'التقاط صورة',
}) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(existingImage);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCapturing(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('تعذر الوصول للكاميرا. يرجى التأكد من الصلاحيات.');
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  }, []);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setPreview(imageData);
        onImageCapture(imageData);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setPreview(imageData);
        onImageCapture(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setPreview(undefined);
    onImageCapture('');
  };

  React.useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="space-y-3">
        {!preview ? (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={startCamera}
              className="flex-1"
              icon={<Camera className="w-4 h-4" />}
            >
              <Camera className="w-4 h-4 ml-2" />
              التقاط صورة
            </Button>
            
            <label className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                asChild
                className="w-full cursor-pointer"
              >
                <span>
                  <Upload className="w-4 h-4 ml-2" />
                  رفع صورة
                </span>
              </Button>
            </label>
          </div>
        ) : (
          <div className="relative rounded-lg overflow-hidden border border-slate-200">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-48 object-cover"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {isCapturing && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl overflow-hidden max-w-2xl w-full">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold">تقاط الصورة</h3>
              <button
                onClick={stopCamera}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="relative bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-96 object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            
            <div className="p-4 flex gap-3 justify-center">
              <Button
                type="button"
                variant="secondary"
                onClick={stopCamera}
              >
                إلغاء
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={captureImage}
                size="lg"
              >
                <Camera className="w-5 h-5 ml-2" />
                التقاط
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
