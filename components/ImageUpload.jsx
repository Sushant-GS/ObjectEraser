import React from 'react';
import { FiUpload } from "react-icons/fi";

const ImageUpload = ({ onFileSelect }) => {
  return (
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
            onChange={onFileSelect}
          />
        </label>
        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
      </div>
    </div>
  );
};

export default ImageUpload;
