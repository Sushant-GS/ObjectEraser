import React, { useState } from 'react'
import { RiMagicFill } from "react-icons/ri"
import ImageUpload from './ImageUpload'
import ImageMarkup from './ImageMarkup'

const Upload = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isMarkupMode, setIsMarkupMode] = useState(false);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
  };

  const handleToggleMarkup = () => {
    setIsMarkupMode(!isMarkupMode);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="text-center">
          <h2 className="text-4xl font-poppins font-bold text-dark-green mb-4">
            Upload Your Image
          </h2>
          <p className="text-sm text-sage">
            Select an image to upload
          </p>
        </div>

        <div className="flex flex-col items-center justify-center px-8 py-10 border-2 border-gray-300 border-dashed rounded-xl min-h-[300px]">
          {selectedImage ? (
            <ImageMarkup 
              selectedImage={selectedImage}
              isMarkupMode={isMarkupMode}
              isDrawing={isDrawing}
              setIsDrawing={setIsDrawing}
              onRemoveImage={handleRemoveImage}
              onToggleMarkup={handleToggleMarkup}
            />
          ) : (
            <ImageUpload onFileSelect={handleFileSelect} />
          )}
        </div>

        {selectedImage && (
          <div className="flex justify-center">
            <button
              className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-light-green transition-colors duration-200 font-medium inline-flex items-center space-x-2"
              onClick={() => {/* function for api call from flask backend */}}
            >
              <RiMagicFill className="h-5 w-5" />
              <span>Process Image</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Upload
