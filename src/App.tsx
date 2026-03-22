import { useState, useRef } from 'react';
import type { DragEvent } from 'react';
import classNames from 'classnames';
import { UploadCloud, Box } from 'lucide-react';
import { Viewer } from './components/Viewer';
import type { ViewerRef } from './components/Viewer';

function App() {
  const [isDragging, setIsDragging] = useState(false);
  const [hasModel, setHasModel] = useState(false);
  const viewerRef = useRef<ViewerRef>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await loadFile(file);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await loadFile(file);
    }
  };

  const loadFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.ifc')) {
      alert("Please upload a valid .ifc file");
      return;
    }
    
    if (viewerRef.current) {
      const success = await viewerRef.current.loadIfc(file);
      if (success) {
        setHasModel(true);
      }
    }
  };

  return (
    <div className="app-container">
      {/* Background 3D Viewer */}
      <Viewer ref={viewerRef} />
      
      {/* Aesthetic Toolbar */}
      {hasModel && (
        <div className="ui-overlay">
          <div className="toolbar pointer-auto">
            <Box className="brand-icon" size={24} />
            <h2>IFC Viewer</h2>
          </div>
        </div>
      )}

      {/* Full screen Drag & Drop Overlay */}
      <div 
        className={classNames('drop-zone', { 
         'active': isDragging,
         'hidden': hasModel && !isDragging
        })}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className={classNames('drop-content', { 'pointer-auto': !hasModel })}>
          <UploadCloud className="drop-icon" />
          <h1>Drop your IFC model here</h1>
          <p>Super fast, client-side, Dalux-style viewing.</p>
          
          <div className="file-input-wrapper pointer-auto">
             <button className="btn-primary">
                Browse Files
             </button>
             <input type="file" accept=".ifc" onChange={handleFileInput} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
