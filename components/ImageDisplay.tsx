
import React from 'react';
import type { GeneratedImage } from '../types';
import { Icon } from './Icon';

interface ImageDisplayProps {
  image: GeneratedImage;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ image }) => {
  const shareText = encodeURIComponent("Check out this photo I generated with Age Shifter AI!");
  const whatsappUrl = `https://wa.me/?text=${shareText}`;
  const downloadFilename = `age_shifter_${image.age}.png`;

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-purple-500/20 flex flex-col">
      <div className="relative">
        <img src={image.src} alt={`Generated at age ${image.age}`} className="w-full h-auto aspect-square object-cover" />
        <div className="absolute top-0 left-0 bg-black/50 px-3 py-1 text-white font-bold rounded-br-lg">
          {image.age}
        </div>
      </div>
      <div className="p-4 mt-auto grid grid-cols-2 gap-3">
        <a
          href={image.src}
          download={downloadFilename}
          className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75"
        >
          <Icon name="download" />
          Download
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-green-500 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-green-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75"
        >
          <Icon name="whatsapp" />
          Share
        </a>
      </div>
    </div>
  );
};
