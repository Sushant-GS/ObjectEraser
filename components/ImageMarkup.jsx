import React, { useEffect, useRef, useState } from 'react';
import { IoCloseCircle } from "react-icons/io5";
import { BsPencilFill, BsEraser } from "react-icons/bs";
import { AiOutlineMinus, AiOutlinePlus } from "react-icons/ai";
import { VscClearAll } from "react-icons/vsc";
import { RiMagicFill } from "react-icons/ri";

const ImageMarkup = ({ 
  selectedImage, 
  isMarkupMode, 
  onRemoveImage, 
  onToggleMarkup, 
  isDrawing, 
  setIsDrawing 
}) => {
  const canvasRef = useRef(null);
  const markupLayerRef = useRef(null);
  const contextRef = useRef(null);
  const markupContextRef = useRef(null);
  const [markerThickness, setMarkerThickness] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [markedImage, setMarkedImage] = useState(null);

  useEffect(() => {
    if (selectedImage && canvasRef.current && markupLayerRef.current) {
      const canvas = canvasRef.current;
      const markupLayer = markupLayerRef.current;
      const context = canvas.getContext('2d');
      const markupContext = markupLayer.getContext('2d');
      
      const image = new Image();
      image.src = selectedImage;
      
      image.onload = () => {
        const containerWidth = 800;
        const containerHeight = 600;
        const scale = Math.min(
          containerWidth / image.width,
          containerHeight / image.height
        );
        
        const scaledWidth = image.width * scale;
        const scaledHeight = image.height * scale;
        
        // Set both canvases to the same size
        canvas.width = scaledWidth;
        canvas.height = scaledHeight;
        markupLayer.width = scaledWidth;
        markupLayer.height = scaledHeight;
        
        // Draw image on base canvas
        context.drawImage(image, 0, 0, scaledWidth, scaledHeight);
        contextRef.current = context;
        markupContextRef.current = markupContext;
        
        // Set markup layer style
        markupContext.strokeStyle = 'black';
        markupContext.lineWidth = markerThickness;
        markupContext.lineCap = 'round';
      };
    }
  }, [selectedImage]);

  const adjustThickness = (delta) => {
    const newThickness = Math.max(1, Math.min(20, markerThickness + delta));
    setMarkerThickness(newThickness);
    if (markupContextRef.current) {
      markupContextRef.current.lineWidth = isEraser ? 20 : newThickness;
    }
  };

  const toggleEraser = () => {
    setIsEraser(!isEraser);
    if (markupContextRef.current) {
      markupContextRef.current.globalCompositeOperation = !isEraser ? 'destination-out' : 'source-over';
      markupContextRef.current.lineWidth = !isEraser ? 20 : markerThickness;
    }
  };

  const getCursorPosition = (event) => {
    const markupLayer = markupLayerRef.current;
    const rect = markupLayer.getBoundingClientRect();
    const scaleX = markupLayer.width / rect.width;
    const scaleY = markupLayer.height / rect.height;
    
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = ({ nativeEvent }) => {
    if (!isMarkupMode) return;
    const pos = getCursorPosition(nativeEvent);
    markupContextRef.current.beginPath();
    markupContextRef.current.moveTo(pos.x, pos.y);
    setIsDrawing(true);
  };

  const draw = ({ nativeEvent }) => {
    if (!isDrawing || !isMarkupMode) return;
    const pos = getCursorPosition(nativeEvent);
    markupContextRef.current.lineTo(pos.x, pos.y);
    markupContextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isMarkupMode) return;
    markupContextRef.current.closePath();
    setIsDrawing(false);
    saveMarkup(); // Auto-save after drawing stops
  };

  const resetMarkup = () => {
    if (markupLayerRef.current) {
      const markupContext = markupLayerRef.current.getContext('2d');
      markupContext.clearRect(0, 0, markupLayerRef.current.width, markupLayerRef.current.height);
    }
  };

  const saveMarkup = () => {
    if (canvasRef.current && markupLayerRef.current) {
      // Create a temporary canvas to merge the layers
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvasRef.current.width;
      tempCanvas.height = canvasRef.current.height;
      const tempContext = tempCanvas.getContext('2d');

      // Draw the original image
      tempContext.drawImage(canvasRef.current, 0, 0);
      // Draw the markup layer on top
      tempContext.drawImage(markupLayerRef.current, 0, 0);

      // Convert to base64 and store in state
      const mergedImage = tempCanvas.toDataURL('image/png');
      setMarkedImage(mergedImage);
    }
  };

  return (
    <div className="relative group">
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="rounded-lg shadow-md"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
        <canvas
          ref={markupLayerRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="absolute top-0 left-0 rounded-lg"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </div>
      <div className="absolute top-2 right-2 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={onRemoveImage}
          className="bg-red-500 text-white rounded-full p-1"
        >
          <IoCloseCircle className="h-5 w-5" />
        </button>
      </div>
      <div className="absolute top-2 left-2 space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center">
        <button
          onClick={onToggleMarkup}
          className={`${isMarkupMode ? 'bg-green-500' : 'bg-gray-500'} text-white rounded-full p-1`}
        >
          <BsPencilFill className="h-5 w-5" />
        </button>
        {isMarkupMode && (
          <>
            <button
              onClick={toggleEraser}
              className={`${isEraser ? 'bg-green-500' : 'bg-gray-500'} text-white rounded-full p-1`}
            >
              <BsEraser className="h-5 w-5" />
            </button>
            {!isEraser && (
              <div className="flex items-center space-x-1 bg-gray-500 rounded-full px-2 py-1">
                <button
                  onClick={() => adjustThickness(-1)}
                  className="text-white hover:text-gray-200"
                >
                  <AiOutlineMinus className="h-4 w-4" />
                </button>
                <span className="text-white text-xs min-w-[20px] text-center">
                  {markerThickness}
                </span>
                <button
                  onClick={() => adjustThickness(1)}
                  className="text-white hover:text-gray-200"
                >
                  <AiOutlinePlus className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="flex justify-center space-x-4 mt-4">
        <button
          onClick={resetMarkup}
          className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-red-600 transition-colors duration-200 font-medium inline-flex items-center space-x-2"
        >
          <VscClearAll className="h-5 w-5" />
          <span>Reset</span>
        </button>
        <button
          onClick={saveMarkup}
          className="bg-dark-green text-beige px-8 py-3 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium inline-flex items-center space-x-2"
        >
          <RiMagicFill className="h-5 w-5" />
          <span>Save</span>
        </button>
      </div>
      {/* Preview of saved marked image */}
      {markedImage && (
        <div className="mt-4">
          <h3 className="text-center mb-2 text-gray-700">Saved Markup Preview</h3>
          <img 
            src={markedImage} 
            alt="Marked up preview" 
            className="max-w-full h-auto rounded-lg shadow-md"
            style={{ maxHeight: '300px' }}
          />
        </div>
      )}
    </div>
  );
};

export default ImageMarkup;
