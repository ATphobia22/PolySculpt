import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface FractalStoreState {
  // Shape parameters
  shape: 'reptile' | 'triangle' | 'sphinx' | 'sierpinski' | 'menger' | 'lotus' | 'spiral' | 'flower' | 'torus' | 'crystal';
  recursionDepth: number;
  scaleFactor: number;
  rotation: { x: number; y: number; z: number };
  symmetry: number;
  
  // Visual settings
  wireframeVisible: boolean;
  autoRotate: boolean;
  colorScheme: string;
  
  // Actions
  setShape: (shape: FractalStoreState['shape']) => void;
  setRecursionDepth: (depth: number) => void;
  setScaleFactor: (factor: number) => void;
  setRotation: (rotation: { x: number; y: number; z: number }) => void;
  setSymmetry: (symmetry: number) => void;
  setWireframeVisible: (visible: boolean) => void;
  setAutoRotate: (rotate: boolean) => void;
  setColorScheme: (scheme: string) => void;
  resetParameters: () => void;
}

const initialState = {
  shape: 'reptile' as const,
  recursionDepth: 3,
  scaleFactor: 0.8,
  rotation: { x: 0, y: 0, z: 0 },
  symmetry: 6,
  wireframeVisible: true,
  autoRotate: false,
  colorScheme: 'monochrome'
};

export const useFractalStore = create<FractalStoreState>()(
  subscribeWithSelector((set) => ({
    ...initialState,
    
    setShape: (shape) => set({ shape }),
    
    setRecursionDepth: (recursionDepth) => {
      // Clamp recursion depth to prevent performance issues
      const clampedDepth = Math.max(1, Math.min(6, recursionDepth));
      set({ recursionDepth: clampedDepth });
    },
    
    setScaleFactor: (scaleFactor) => {
      // Clamp scale factor to reasonable range
      const clampedScale = Math.max(0.1, Math.min(2.0, scaleFactor));
      set({ scaleFactor: clampedScale });
    },
    
    setRotation: (rotation) => set({ rotation }),
    
    setSymmetry: (symmetry) => {
      // Clamp symmetry to reasonable range
      const clampedSymmetry = Math.max(2, Math.min(12, symmetry));
      set({ symmetry: clampedSymmetry });
    },
    
    setWireframeVisible: (wireframeVisible) => set({ wireframeVisible }),
    
    setAutoRotate: (autoRotate) => set({ autoRotate }),
    
    setColorScheme: (colorScheme) => set({ colorScheme }),
    
    resetParameters: () => set(initialState)
  }))
);

// Subscribe to changes for debugging
useFractalStore.subscribe(
  (state) => state.recursionDepth,
  (recursionDepth) => {
    console.log('Recursion depth changed:', recursionDepth);
  }
);

useFractalStore.subscribe(
  (state) => state.shape,
  (shape) => {
    console.log('Shape changed:', shape);
  }
);
