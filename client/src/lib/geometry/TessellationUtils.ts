import * as THREE from 'three';

export class TessellationUtils {
  /**
   * Add internal tessellation to a geometry
   */
  static addInternalTessellation(
    geometry: THREE.BufferGeometry, 
    depth: number, 
    symmetry: number
  ): THREE.BufferGeometry {
    const newGeometry = geometry.clone();
    
    // Get original vertices
    const positions = newGeometry.getAttribute('position').array as Float32Array;
    const originalVertices: number[] = [];
    
    for (let i = 0; i < positions.length; i++) {
      originalVertices.push(positions[i]);
    }

    // Add internal grid structure
    this.addInternalGrid(newGeometry, depth, symmetry);
    
    // Add radial symmetry lines
    this.addRadialLines(newGeometry, symmetry);
    
    return newGeometry;
  }

  /**
   * Add internal grid structure
   */
  private static addInternalGrid(geometry: THREE.BufferGeometry, depth: number, symmetry: number) {
    const positions = geometry.getAttribute('position').array as Float32Array;
    const newVertices: number[] = [];
    const newIndices: number[] = [];
    
    // Copy original vertices
    for (let i = 0; i < positions.length; i++) {
      newVertices.push(positions[i]);
    }

    const originalVertexCount = positions.length / 3;
    let vertexOffset = originalVertexCount;

    // Create internal grid
    const gridSize = Math.pow(2, depth);
    const step = 2.0 / gridSize;

    for (let x = -1; x <= 1; x += step) {
      for (let y = -1; y <= 1; y += step) {
        for (let z = -0.5; z <= 0.5; z += step) {
          // Validate coordinates before adding
          if (isFinite(x) && isFinite(y) && isFinite(z)) {
            newVertices.push(x, y, z);
            
            // Connect to nearby points
            if (vertexOffset > originalVertexCount) {
              // Add connections to create internal structure
              const connections = this.getGridConnections(vertexOffset, gridSize);
              newIndices.push(...connections);
            }
            
            vertexOffset++;
          }
        }
      }
    }

    // Update geometry
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(newVertices, 3));
    if (newIndices.length > 0) {
      const existingIndices = geometry.getIndex()?.array || [];
      const combinedIndices = Array.from(existingIndices).concat(newIndices);
      geometry.setIndex(combinedIndices);
    }
  }

  /**
   * Add radial symmetry lines
   */
  private static addRadialLines(geometry: THREE.BufferGeometry, symmetry: number) {
    const positions = geometry.getAttribute('position').array as Float32Array;
    const newVertices: number[] = [];
    
    // Copy original vertices
    for (let i = 0; i < positions.length; i++) {
      newVertices.push(positions[i]);
    }

    const center = { x: 0, y: 0, z: 0 };
    const radius = 2;

    // Add radial lines for symmetry
    for (let i = 0; i < symmetry; i++) {
      const angle = (i / symmetry) * Math.PI * 2;
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y + Math.sin(angle) * radius;
      
      // Validate coordinates before adding
      if (isFinite(x) && isFinite(y) && isFinite(center.x) && isFinite(center.y) && isFinite(center.z)) {
        // Add line from center to edge
        newVertices.push(center.x, center.y, center.z);
        newVertices.push(x, y, center.z);
        
        // Add spiral connections
        for (let r = 0.2; r < radius; r += 0.3) {
          const spiralAngle = angle + (r / radius) * Math.PI;
          const sx = center.x + Math.cos(spiralAngle) * r;
          const sy = center.y + Math.sin(spiralAngle) * r;
          const sz = center.z + r * 0.1;
          
          if (isFinite(sx) && isFinite(sy) && isFinite(sz)) {
            newVertices.push(sx, sy, sz);
          }
        }
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(newVertices, 3));
  }

  /**
   * Generate wireframe geometry for internal structure
   */
  static generateWireframe(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
    const wireframeGeometry = new THREE.WireframeGeometry(geometry);
    return wireframeGeometry;
  }

  /**
   * Get grid connections for internal structure
   */
  private static getGridConnections(vertexIndex: number, gridSize: number): number[] {
    const connections: number[] = [];
    
    // Simple grid connections (this could be more sophisticated)
    if (vertexIndex > 0) {
      connections.push(vertexIndex - 1, vertexIndex);
    }
    
    return connections;
  }

  /**
   * Apply geometric transformations for meditation patterns
   */
  static applyMeditationTransform(
    geometry: THREE.BufferGeometry, 
    type: 'spiral' | 'mandala' | 'flower'
  ): THREE.BufferGeometry {
    const positions = geometry.getAttribute('position').array as Float32Array;
    const transformedPositions = new Float32Array(positions.length);

    for (let i = 0; i < positions.length; i += 3) {
      let x = positions[i];
      let y = positions[i + 1];
      let z = positions[i + 2];

      switch (type) {
        case 'spiral':
          const radius = Math.sqrt(x * x + y * y);
          const angle = Math.atan2(y, x) + radius * 0.5;
          x = radius * Math.cos(angle);
          y = radius * Math.sin(angle);
          z += radius * 0.1;
          break;
          
        case 'mandala':
          const distance = Math.sqrt(x * x + y * y);
          const polarAngle = Math.atan2(y, x);
          const modulation = Math.sin(polarAngle * 8) * 0.1;
          x *= (1 + modulation);
          y *= (1 + modulation);
          z += Math.sin(distance * 5) * 0.1;
          break;
          
        case 'flower':
          const r = Math.sqrt(x * x + y * y);
          const theta = Math.atan2(y, x);
          const petalFunction = Math.cos(theta * 5) * 0.3;
          x *= (1 + petalFunction);
          y *= (1 + petalFunction);
          z += Math.sin(r * 3) * 0.2;
          break;
      }

      transformedPositions[i] = x;
      transformedPositions[i + 1] = y;
      transformedPositions[i + 2] = z;
    }

    const newGeometry = geometry.clone();
    newGeometry.setAttribute('position', new THREE.BufferAttribute(transformedPositions, 3));
    newGeometry.computeVertexNormals();
    
    return newGeometry;
  }
}
