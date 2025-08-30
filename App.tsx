
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { recognizeGesture } from './services/geminiService';
import { HandIcon } from './components/Icon';

const App: React.FC = () => {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [recognizedGesture, setRecognizedGesture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setImageBase64(reader.result as string);
      setMimeType(file.type);
      setRecognizedGesture(null);
      setError(null);
    };
    reader.onerror = () => {
      setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleRecognize = useCallback(async () => {
    if (!imageBase64) {
      setError("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecognizedGesture(null);

    try {
      const base64Data = imageBase64.split(',')[1];
      const gesture = await recognizeGesture(base64Data, mimeType);
      setRecognizedGesture(gesture);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [imageBase64, mimeType]);
  
  const handleClear = () => {
    setImageBase64(null);
    setMimeType('');
    setRecognizedGesture(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl bg-slate-800/50 rounded-2xl shadow-2xl backdrop-blur-sm border border-slate-700 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            <div className="flex flex-col space-y-6">
              <h2 className="text-2xl font-bold text-cyan-400">Upload Gesture Image</h2>
              <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={imageBase64} onClear={handleClear} />
              {imageBase64 && (
                <button
                  onClick={handleRecognize}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75"
                >
                  {isLoading ? (
                    'Recognizing...'
                  ) : (
                    <>
                      <HandIcon className="w-5 h-5 mr-2" />
                      Recognize Gesture
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="flex flex-col space-y-6">
               <h2 className="text-2xl font-bold text-purple-400">Recognition Result</h2>
              <ResultDisplay
                isLoading={isLoading}
                gesture={recognizedGesture}
                error={error}
              />
            </div>
          </div>
        </div>
        <footer className="text-center mt-8 text-slate-500 text-sm">
            <p>Powered by Gemini. For demonstration purposes only.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
