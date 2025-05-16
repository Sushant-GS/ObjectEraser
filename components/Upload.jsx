import React, { useRef, useState } from 'react'
import { RiMagicFill } from "react-icons/ri"
import ImageUpload from './ImageUpload'
import ImageMarkup from './ImageMarkup'
import axios from 'axios'
import { getMarkupMask } from '../utilities/Markup'

const Upload = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isMarkupMode, setIsMarkupMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState(null)
  const [error, setError] = useState(null)
  const markupRef = useRef(null)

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

  const fetchImage = async () => {
    const response = await fetch('http://127.0.0.1:5000/uploads');
    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob);
    setProcessedImage(imageUrl); // For <img src={processedImage} />
  };
  

  const handleRemoveImage = () => {
    setSelectedImage(null);
  };

  const handleToggleMarkup = () => {
    setIsMarkupMode(!isMarkupMode);
  };

  const handleProcessImage = async () => {
    try {
      setIsProcessing(true);
      setError(null);

      if (!markupRef.current || !selectedImage) {
        throw new Error('Image or markup is not available');
      }

      const markupCanvas = markupRef.current.current;
      if (!markupCanvas) {
        throw new Error('Markup canvas is not available');
      }

      // Get mask data
      const mask = getMarkupMask({ markupLayerRef: markupCanvas });
      if (!mask) {
        throw new Error('Failed to generate mask from markup');
      }

      // Convert the base64 image to a Blob
      const imageBlob = await fetch(selectedImage).then(r => r.blob());

      // Create form data
      const formData = new FormData();
      formData.append('image', imageBlob, 'image.png');
      
      // Send mask as a string as expected by the backend
      formData.append('mask', JSON.stringify(mask));

      // const response = await axios.post('http://127.0.0.1:5000/uploads', formData, {
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      // });

      // if (response.status !== 200) {
      //   throw new Error(`Server responded with status: ${response.status}`);
      // }

      // // Handle the response which now returns JSON with base64 image
      // const processedImageBase64 = response.data.processed_image_base64;
      // const processedImageUrl = `data:image/jpeg;base64,${processedImageBase64}`;
      // setProcessedImage(processedImageUrl);

      // const response = await axios.post('http://127.0.0.1:5000/uploads', formData, {
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      //   responseType: 'blob', // <-- Crucial: tells Axios to expect binary data
      // });
      
      // if (response.status !== 200) {
      //   throw new Error(`Server responded with status: ${response.status}`);
      // }
      
      // // Convert blob to object URL and display it
      // const blob = response.data;
      // const imageUrl = URL.createObjectURL(blob);
      // setProcessedImage(imageUrl);

      try {
        const response = await fetch('https://object-eraser-backend22.onrender.com/uploads', {
          method: 'POST',
          body: formData,
          // No need to set Content-Type; fetch handles it automatically for FormData
        });
      
        if (!response.ok) {
          throw new Error(`Server responded with status: ${response.status}`);
        }
      
        const blob = await response.blob(); // Equivalent to responseType: 'blob'
        const imageUrl = URL.createObjectURL(blob);
        setProcessedImage(imageUrl); // Set to an <img src={...} />
      } catch (error) {
        console.error('Upload failed:', error);
      }

    } catch (error) {
      console.error(`Error: ${error}`);
      setError(error.message || 'Failed to process image');
    } finally {
      setIsProcessing(false);
    }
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
              ref={markupRef}
            />
          ) : (
            <ImageUpload onFileSelect={handleFileSelect} />
          )}
        </div>

        {selectedImage && (
          <div className="flex justify-center">
            <button
              className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-light-green transition-colors duration-200 font-medium inline-flex items-center space-x-2"
              onClick={handleProcessImage}
            >
              <RiMagicFill className="h-5 w-5" />
              <span>Process Image</span>
            </button>
          </div>
        )}
        {isProcessing && (
          <div className="flex justify-center">
            <p className="text-sm text-gray-500">Processing...</p>
          </div>
        )}

        {processedImage && (
          <div className='mt-8 flex flex-col items-center'>
            <h3 className='text-center mb-2 text-xl font-medium text-dark-green'>
              Processed Result
            </h3>
            <img
              src={processedImage} 
              alt="Processed Result" 
              className='max-w-full h-auto rounded-lg shadow-md'
              style={{ maxHeight: '500px' }}/>
              <button
                className='mt-4 bg-dark-green text-beige px-6 py-2 rounded-lg hover:bg-light-green transition-colors duration-200 font-medium'
                onClick={() => {
                  const link = document.createElement('a')
                  link.href = processedImage
                  link.download = 'processed-image.png'
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                }}
              >
                Download Result
              </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Upload
