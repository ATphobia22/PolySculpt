import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, BufferGeometry, Material } from 'three';
import * as THREE from 'three';
import { useFractalStore } from '../lib/stores/useFractalStore';
import { RepTileGenerator } from '../lib/geometry/RepTileGenerator';
import { FractalGenerator } from '../lib/geometry/FractalGenerator';
import { TessellationUtils } from '../lib/geometry/TessellationUtils';
import { MetaphysicalShapes } from '../lib/geometry/MetaphysicalShapes';

interface FractalCanvasProps {
  nodeGeometry?: THREE.BufferGeometry | null;
}

const FractalCanvas: React.FC<FractalCanvasProps> = ({ nodeGeometry }) => {
  const meshRef = useRef<Mesh>(null);
  const wireframeRef = useRef<Mesh>(null);
  
  const {
    shape,
    recursionDepth,
    scaleFactor,
    rotation,
    symmetry,
    wireframeVisible,
    autoRotate,
    colorScheme
  } = useFractalStore();

  // Generate geometry based on current parameters or use node geometry
  const { geometry, wireframeGeometry } = useMemo(() => {
    let baseGeometry: BufferGeometry;
    
    // Use node geometry if available, otherwise generate fractal
    if (nodeGeometry) {
      baseGeometry = nodeGeometry.clone();
    } else {
      // Generate base shape
      if (shape === 'reptile') {
        baseGeometry = RepTileGenerator.generateSquareRepTile(recursionDepth, scaleFactor);
      } else if (shape === 'triangle') {
        baseGeometry = RepTileGenerator.generateTriangleRepTile(recursionDepth, scaleFactor);
      } else if (shape === 'sphinx') {
        baseGeometry = RepTileGenerator.generateSphinxRepTile(recursionDepth, scaleFactor);
      } else if (shape === 'sierpinski') {
        baseGeometry = FractalGenerator.generateSierpinski(recursionDepth, scaleFactor);
      } else if (shape === 'menger') {
        baseGeometry = FractalGenerator.generateMengerSponge(recursionDepth, scaleFactor);
      } else if (shape === 'lotus') {
        baseGeometry = MetaphysicalShapes.generateLotusMandala(recursionDepth, scaleFactor);
      } else if (shape === 'spiral') {
        baseGeometry = MetaphysicalShapes.generateGoldenSpiral(recursionDepth, scaleFactor);
      } else if (shape === 'flower') {
        baseGeometry = MetaphysicalShapes.generateFlowerOfLife(recursionDepth, scaleFactor);
      } else if (shape === 'torus') {
        baseGeometry = MetaphysicalShapes.generateCosmicTorus(recursionDepth, scaleFactor);
      } else if (shape === 'crystal') {
        baseGeometry = MetaphysicalShapes.generateCrystalMatrix(recursionDepth, scaleFactor);
      } else {
        baseGeometry = RepTileGenerator.generateSquareRepTile(recursionDepth, scaleFactor);
      }

      // Apply tessellation and internal structure only to generated fractals
      baseGeometry = TessellationUtils.addInternalTessellation(
        baseGeometry, 
        recursionDepth,
        symmetry
      );
    }

    // Generate wireframe for internal structure
    const wireframe = TessellationUtils.generateWireframe(baseGeometry);

    return {
      geometry: baseGeometry,
      wireframeGeometry: wireframe
    };
  }, [shape, recursionDepth, scaleFactor, symmetry, nodeGeometry]);

  // Get color based on color scheme - darker colors for white background
  const getColor = (scheme: string) => {
    const schemes = {
      meditation: '#1a5490',
      nature: '#2e7d32',
      cosmic: '#6a1b9a',
      fire: '#d32f2f',
      ocean: '#0277bd',
      monochrome: '#212121',
      rainbow: '#c62828',
      aurora: '#00695c',
      sunset: '#e65100',
      galaxy: '#4a148c'
    };
    return schemes[scheme as keyof typeof schemes] || '#1a5490';
  };

  // Auto-rotation animation
  useFrame((state, delta) => {
    if (meshRef.current && autoRotate) {
      meshRef.current.rotation.x += delta * 0.1;
      meshRef.current.rotation.y += delta * 0.15;
      meshRef.current.rotation.z += delta * 0.05;
    }
    
    if (wireframeRef.current && autoRotate) {
      wireframeRef.current.rotation.x += delta * 0.1;
      wireframeRef.current.rotation.y += delta * 0.15;
      wireframeRef.current.rotation.z += delta * 0.05;
    }

    // Apply manual rotation
    if (meshRef.current) {
      meshRef.current.rotation.x = rotation.x;
      meshRef.current.rotation.y = rotation.y;
      meshRef.current.rotation.z = rotation.z;
    }
    
    if (wireframeRef.current) {
      wireframeRef.current.rotation.x = rotation.x;
      wireframeRef.current.rotation.y = rotation.y;
      wireframeRef.current.rotation.z = rotation.z;
    }
  });

  return (
    <group>
      {/* Main tessellated mesh */}
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshPhongMaterial 
          color={getColor(colorScheme)}
          transparent={true}
          opacity={0.95}
          shininess={100}
          specular="#ffffff"
        />
      </mesh>

      {/* Internal wireframe structure */}
      {wireframeVisible && (
        <mesh ref={wireframeRef} geometry={wireframeGeometry}>
          <meshBasicMaterial 
            color="#000000"
            wireframe={true}
            transparent={true}
            opacity={0.4}
          />
        </mesh>
      )}
    </group>
  );
};

export default FractalCanvas;
