import React, { useState } from 'react'
import { IoCloseCircle } from "react-icons/io5"
import { FiUpload } from "react-icons/fi"
import { RiMagicFill } from "react-icons/ri"

const Upload = () => {
  const [selectedImage, setSelectedImage] = useState(null);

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
            <div className="relative group">
              <img
                src={selectedImage}
                alt="Preview"
                className="max-h-52 rounded-lg shadow-md"
              />
              <button
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                <IoCloseCircle className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="space-y-6 text-center">
              <FiUpload className="mx-auto h-16 w-16 text-dark-green" />
              <div className="space-y-4">
                <label className="block">
                  <span className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-light-green transition-colors duration-200 font-medium cursor-pointer inline-flex items-center space-x-2">
                    <span>Upload</span>
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileSelect}
                  />
                </label>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
          )}
        </div>

        {selectedImage && (
          <div className="flex justify-center">
            <button
              className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-light-green transition-colors duration-200 font-medium inline-flex items-center space-x-2"
              onClick={() => {/* Handle processing */}}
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
