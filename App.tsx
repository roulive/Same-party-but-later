import React, { useState, useCallback } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { ImageDisplay } from './components/ImageDisplay';
import { generateAgedImage } from './services/geminiService';
import type { GeneratedImage } from './types';

const AGES_TO_GENERATE = [
  { label: "90s", prompt: "as a person in their 90s" },
];

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (base64: string, file: File) => {
    setOriginalImage(base64);
    setOriginalFile(file);
    setGeneratedImages([]);
    setError(null);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage || !originalFile) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const generationPromises = AGES_TO_GENERATE.map(ageInfo => 
        generateAgedImage(originalImage, originalFile.type, ageInfo.prompt)
          .then(src => ({ age: ageInfo.label, src }))
      );

      const results = await Promise.all(generationPromises);
      setGeneratedImages(results);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during image generation.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, originalFile]);

  const handleReset = () => {
    setOriginalImage(null);
    setOriginalFile(null);
    setGeneratedImages([]);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Same party in 30 years
          </h1>
          <p className="mt-2 text-lg text-gray-400">From this year's celebration to the reunion decades from now.</p>
        </header>

        <main className="bg-gray-800/50 rounded-2xl shadow-2xl p-6 backdrop-blur-sm border border-gray-700">
          {!originalImage ? (
            <ImageUpload onImageUpload={handleImageUpload} />
          ) : (
            <div className="flex flex-col items-center gap-6">
              <h2 className="text-2xl font-bold text-gray-200">Your Photo</h2>
              <div className="relative group">
                <img src={originalImage} alt="Uploaded" className="max-w-xs w-full h-auto rounded-xl shadow-lg" />
                <button 
                  onClick={handleReset}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                  aria-label="Remove image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <button
                onClick={handleGenerateClick}
                disabled={isLoading}
                className="w-full max-w-xs px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </>
                ) : (
                  'Travel to the Future'
                )}
              </button>
            </div>
          )}

          {isLoading && (
            <div className="text-center mt-8">
              <p className="text-gray-400 animate-pulse">AI is traveling through time... This may take a minute.</p>
            </div>
          )}

          {error && (
            <div className="mt-8 text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Oh no!</strong>
              <span className="block sm:inline ml-2">{error}</span>
            </div>
          )}
          
          {generatedImages.length > 0 && !isLoading && (
            <div className="mt-12">
              <h2 className="text-3xl font-bold text-center mb-8 text-gray-200">30 Years Later...</h2>
              <div className="grid grid-cols-1 justify-items-center gap-6">
                {generatedImages.map((image) => (
                  <div key={image.age} className="w-full max-w-sm">
                    <ImageDisplay image={image} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;