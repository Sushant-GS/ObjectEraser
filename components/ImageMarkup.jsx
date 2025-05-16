import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { IoCloseCircle } from "react-icons/io5";
import { BsPencilFill, BsEraser } from "react-icons/bs";
import { VscClearAll } from "react-icons/vsc";

const ImageMarkup = forwardRef(({ 
  selectedImage, 
  isMarkupMode, 
  onRemoveImage, 
  onToggleMarkup, 
  isDrawing, 
  setIsDrawing 
}, ref) => {
  const canvasRef = useRef(null);
  const markupLayerRef = useRef(null);
  const contextRef = useRef(null);
  const markupContextRef = useRef(null);
  const [markerThickness, setMarkerThickness] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [eraserThickness, setEraserThickness] = useState(20);
  const [markedImage, setMarkedImage] = useState(null);

  useImperativeHandle(ref, () => ({
    current: markupLayerRef
  }))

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
        
        // const scaledWidth = image.width * scale;
        // const scaledHeight = image.height * scale;
        const scaledWidth = 512;
        const scaledHeight = 512;
        console.log("ssss", scaledWidth, scaledHeight)
        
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

  const adjustThickness = (newThickness) => {
    setMarkerThickness(newThickness);
    if (markupContextRef.current) {
      markupContextRef.current.lineWidth = isEraser ? eraserThickness : newThickness;
    }
  };

  const toggleEraser = () => {
    setIsEraser(!isEraser);
    if (markupContextRef.current) {
      markupContextRef.current.globalCompositeOperation = !isEraser ? 'destination-out' : 'source-over';
      markupContextRef.current.lineWidth = !isEraser ? eraserThickness : markerThickness;
    }
  };

  const handleEraserThicknessChange = (e) => {
    const newThickness = parseInt(e.target.value);
    setEraserThickness(newThickness);
    if (isEraser && markupContextRef.current) {
      markupContextRef.current.lineWidth = newThickness;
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
    <div>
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
      </div>

      {/* Toolbar Section */}
      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
        <div className="flex items-center justify-start space-x-4">
          <button
            onClick={onToggleMarkup}
            className={`${
              isMarkupMode ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 hover:bg-gray-600'
            } text-white rounded-lg px-4 py-2 flex items-center space-x-2 transition-colors duration-200`}
          >
            <BsPencilFill className="h-5 w-5" />
            <span>{isMarkupMode ? 'Drawing Mode' : 'Enable Drawing'}</span>
          </button>

          {isMarkupMode && (
            <>
              <button
                onClick={toggleEraser}
                className={`${
                  isEraser ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 hover:bg-gray-600'
                } text-white rounded-lg px-4 py-2 flex items-center space-x-2 transition-colors duration-200`}
              >
                <BsEraser className="h-5 w-5" />
                <span>Eraser</span>
              </button>
              <button
                onClick={resetMarkup}
                className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-4 py-2 flex items-center space-x-2 transition-colors duration-200"
              >
                <VscClearAll className="h-5 w-5" />
                <span>Clear All</span>
              </button>
              <button
                onClick={onRemoveImage}
                className="bg-gray-500 hover:bg-gray-600 text-white rounded-lg px-4 py-2 flex items-center space-x-2 transition-colors duration-200"
              >
                <IoCloseCircle className="h-5 w-5" />
                <span>Remove Image</span>
              </button>
            </>
          )}
        </div>

        {/* Control Sliders */}
        {isMarkupMode && (
          <div className="mt-4 space-y-4">
            {!isEraser && (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700 min-w-[100px]">
                  Marker Size: {markerThickness}px
                </span>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={markerThickness}
                  onChange={(e) => adjustThickness(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}
            
            {isEraser && (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700 min-w-[100px]">
                  Eraser Size: {eraserThickness}px
                </span>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={eraserThickness}
                  onChange={handleEraserThicknessChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preview Section */}
      {markedImage && (
        <div className="mt-4 flex flex-col items-center">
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
});

export default ImageMarkup;
