import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { OrbitControls } from "@react-three/drei";
import "@fontsource/inter";
import FractalCanvas from "./components/FractalCanvas";
import ParameterControls from "./components/ParameterControls";
import ExportPanel from "./components/ExportPanel";
import NodeGraph from "./components/NodeGraph";
import * as THREE from 'three';

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [nodeGeometry, setNodeGeometry] = useState<THREE.BufferGeometry | null>(null);

  // Show the canvas once everything is loaded
  useEffect(() => {
    setShowCanvas(true);
  }, []);

  const handleNodeGeometryUpdate = (geometry: THREE.BufferGeometry) => {
    setNodeGeometry(geometry);
  };

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'
    }}>
      {showCanvas && (
        <>
          {/* 3D Canvas */}
          <Canvas
            shadows
            camera={{
              position: [0, 0, 10],
              fov: 45,
              near: 0.1,
              far: 1000
            }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              alpha: true
            }}
            style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }}
          >
            <color attach="background" args={["#ffffff"]} />
            
            {/* Lighting - brighter for white background */}
            <ambientLight intensity={0.6} />
            <directionalLight position={[10, 10, 5]} intensity={0.8} castShadow />
            <directionalLight position={[-10, -10, -5]} intensity={0.5} />
            <pointLight position={[0, 5, 0]} intensity={0.4} color="#ffffff" />
            
            {/* Controls */}
            <OrbitControls 
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              maxDistance={50}
              minDistance={2}
            />
            
            <Suspense fallback={null}>
              <FractalCanvas nodeGeometry={nodeGeometry} />
            </Suspense>
            
          </Canvas>

          {/* UI Overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 2
          }}>
            {/* Parameter Controls - Left Panel */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              pointerEvents: 'auto'
            }}>
              <ParameterControls />
            </div>

            {/* Export Panel - Right Panel */}
            <div style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              pointerEvents: 'auto'
            }}>
              <ExportPanel />
            </div>

            {/* Title */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
              textAlign: 'center'
            }}>
              <div style={{
                color: '#1a1a1a',
                fontSize: '26px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '600',
                letterSpacing: '3px',
              }}>
                POLYSCULPT
              </div>
              <div style={{
                color: '#777777',
                fontSize: '11px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '400',
                letterSpacing: '2px',
                marginTop: '2px',
              }}>
                PROCEDURAL GEOMETRY ENGINE
              </div>
            </div>

            {/* Node Graph Overlay */}
            <NodeGraph onGeometryUpdate={handleNodeGeometryUpdate} />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
