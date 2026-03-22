import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import * as OBC from '@thatopen/components';
import * as THREE from 'three';

export interface ViewerRef {
  loadIfc: (file: File) => Promise<boolean>;
}

export const Viewer = forwardRef<ViewerRef>((_props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingMsg, setLoadingMsg] = useState<string | null>("Initializing Viewer...");
  const componentsRef = useRef<OBC.Components | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Initialize openbim components
    const components = new OBC.Components();
    componentsRef.current = components;

    const worlds = components.get(OBC.Worlds);
    const world = worlds.create<OBC.SimpleScene, OBC.SimpleCamera, OBC.SimpleRenderer>();
    
    world.scene = new OBC.SimpleScene(components);
    world.renderer = new OBC.SimpleRenderer(components, containerRef.current);
    world.camera = new OBC.SimpleCamera(components);
    
    world.scene.setup();
    // Allow the background color from CSS to show through
    world.scene.three.background = null; 
    
    components.init();

    // Create a generic grid
    const grids = components.get(OBC.Grids);
    grids.create(world);

    // Setup IfcLoader to get WASM required for IFC parsing
    const ifcLoader = components.get(OBC.IfcLoader);
    ifcLoader.setup();

    setLoadingMsg(null);

    return () => {
      components.dispose();
    };
  }, []);

  useImperativeHandle(ref, () => ({
    loadIfc: async (file: File) => {
      if (!componentsRef.current) return false;
      setLoadingMsg(`Processing ${file.name}...`);
      
      try {
        const components = componentsRef.current;
        const ifcLoader = components.get(OBC.IfcLoader);
        const worlds = components.get(OBC.Worlds);
        
        // Assuming there is only one world setup
        const world = worlds.list.values().next().value;
        if (!world) throw new Error("World not initialized");

        // Convert the File object to Uint8Array
        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);
        
        // Load the model
        const model = await ifcLoader.load(buffer, true, file.name);
        
        // Add model to the world scene
        world.scene.three.add(model as unknown as THREE.Object3D);

        // Zoom to fit the model
        if (world.camera.controls) {
            await world.camera.controls.fitToSphere(model as any, true);
        }

        setLoadingMsg(null);
        return true;
      } catch (err) {
        console.error("Error loading IFC:", err);
        setLoadingMsg("Failed to load IFC. Check console.");
        setTimeout(() => setLoadingMsg(null), 3000);
        return false;
      }
    }
  }));

  return (
    <div className="viewer-container" ref={containerRef}>
      <div className={`loading-overlay ${!loadingMsg ? 'hidden' : ''}`}>
        <div className="loader-container">
          <div className="loader"></div>
          <div className="loading-text">{loadingMsg}</div>
        </div>
      </div>
    </div>
  );
});

Viewer.displayName = "Viewer";
