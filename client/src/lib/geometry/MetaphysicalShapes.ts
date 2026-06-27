import * as THREE from 'three';

export class MetaphysicalShapes {
  /**
   * Generate a Lotus Mandala geometry
   */
  static generateLotusMandala(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const petals = 8;
    const layers = depth;
    
    for (let layer = 0; layer < layers; layer++) {
      const radius = (layer + 1) * scale * 0.5;
      const petalSize = radius / layers;
      
      for (let petal = 0; petal < petals; petal++) {
        const angle = (petal / petals) * Math.PI * 2;
        const petalAngle = Math.PI / petals;
        
        // Create petal shape
        for (let segment = 0; segment <= 10; segment++) {
          const t = segment / 10;
          const petalRadius = Math.sin(t * Math.PI) * petalSize;
          const segmentAngle = angle + (t - 0.5) * petalAngle;
          
          const x = Math.cos(segmentAngle) * (radius + petalRadius * Math.cos(angle + t * Math.PI));
          const y = Math.sin(segmentAngle) * (radius + petalRadius * Math.sin(angle + t * Math.PI));
          const z = Math.sin(t * Math.PI * 2) * 0.1 * layer;
          
          vertices.push(x, y, z);
          uvs.push(t, layer / layers);
          
          if (segment > 0) {
            const current = vertices.length / 3 - 1;
            const previous = current - 1;
            const center = 0;
            
            indices.push(center, previous, current);
          }
        }
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate a Golden Spiral geometry
   */
  static generateGoldenSpiral(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const phi = (1 + Math.sqrt(5)) / 2; // Golden ratio
    const turns = depth * 2;
    const points = 100 * depth;

    for (let i = 0; i <= points; i++) {
      const t = i / points;
      const angle = t * turns * Math.PI * 2;
      const radius = Math.pow(phi, angle / Math.PI) * scale * 0.1;
      
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = t * scale * 0.5 - scale * 0.25;
      
      vertices.push(x, y, z);
      uvs.push(t, Math.abs(Math.sin(angle)));
      
      if (i > 0) {
        indices.push(i - 1, i);
      }
    }

    // Create spiral tube
    const tubeVertices: number[] = [];
    const tubeIndices: number[] = [];
    const tubeUvs: number[] = [];
    
    for (let i = 0; i < points; i++) {
      const t = i / points;
      const angle = t * turns * Math.PI * 2;
      const radius = Math.pow(phi, angle / Math.PI) * scale * 0.1;
      const tubeRadius = 0.02 * scale;
      
      for (let ring = 0; ring < 8; ring++) {
        const ringAngle = (ring / 8) * Math.PI * 2;
        const x = Math.cos(angle) * radius + Math.cos(ringAngle) * tubeRadius;
        const y = Math.sin(angle) * radius + Math.sin(ringAngle) * tubeRadius;
        const z = t * scale * 0.5 - scale * 0.25;
        
        tubeVertices.push(x, y, z);
        tubeUvs.push(t, ring / 8);
        
        if (i > 0) {
          const current = i * 8 + ring;
          const prev = (i - 1) * 8 + ring;
          const nextRing = i * 8 + ((ring + 1) % 8);
          const prevNextRing = (i - 1) * 8 + ((ring + 1) % 8);
          
          tubeIndices.push(prev, current, nextRing);
          tubeIndices.push(prev, nextRing, prevNextRing);
        }
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(tubeVertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(tubeUvs, 2));
    geometry.setIndex(tubeIndices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate Flower of Life geometry
   */
  static generateFlowerOfLife(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const circles = [];
    const radius = scale * 0.5;
    
    // Create overlapping circles pattern
    circles.push({ x: 0, y: 0 });
    
    for (let layer = 1; layer <= depth; layer++) {
      const layerRadius = radius * layer;
      const circlesInLayer = 6 * layer;
      
      for (let i = 0; i < circlesInLayer; i++) {
        const angle = (i / circlesInLayer) * Math.PI * 2;
        const x = Math.cos(angle) * layerRadius;
        const y = Math.sin(angle) * layerRadius;
        circles.push({ x, y });
      }
    }

    // Generate geometry for each circle intersection
    circles.forEach((circle, circleIndex) => {
      const segments = 24;
      const centerIndex = vertices.length / 3;
      
      // Center point
      vertices.push(circle.x, circle.y, 0);
      uvs.push(0.5, 0.5);
      
      // Circle points
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const x = circle.x + Math.cos(angle) * radius * 0.3;
        const y = circle.y + Math.sin(angle) * radius * 0.3;
        const z = Math.sin(angle * 6) * 0.05;
        
        vertices.push(x, y, z);
        uvs.push((Math.cos(angle) + 1) / 2, (Math.sin(angle) + 1) / 2);
        
        if (i > 0) {
          indices.push(centerIndex, centerIndex + i, centerIndex + i + 1);
        }
      }
    });

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate Cosmic Torus geometry
   */
  static generateCosmicTorus(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const majorRadius = scale * 0.8;
    const minorRadius = scale * 0.3;
    const majorSegments = 32 * depth;
    const minorSegments = 16 * depth;

    for (let i = 0; i <= majorSegments; i++) {
      const u = (i / majorSegments) * Math.PI * 2;
      
      for (let j = 0; j <= minorSegments; j++) {
        const v = (j / minorSegments) * Math.PI * 2;
        
        // Add cosmic distortion
        const cosmicWave = Math.sin(u * 4 + v * 2) * 0.1;
        const energyField = Math.cos(u * 6 - v * 3) * 0.05;
        
        const x = (majorRadius + (minorRadius + cosmicWave) * Math.cos(v)) * Math.cos(u);
        const y = (majorRadius + (minorRadius + cosmicWave) * Math.cos(v)) * Math.sin(u);
        const z = (minorRadius + energyField) * Math.sin(v);
        
        vertices.push(x, y, z);
        uvs.push(i / majorSegments, j / minorSegments);
        
        if (i < majorSegments && j < minorSegments) {
          const a = i * (minorSegments + 1) + j;
          const b = (i + 1) * (minorSegments + 1) + j;
          const c = (i + 1) * (minorSegments + 1) + (j + 1);
          const d = i * (minorSegments + 1) + (j + 1);
          
          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate Crystal Matrix geometry
   */
  static generateCrystalMatrix(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    const crystalCount = Math.pow(3, depth);
    const baseSize = scale / depth;

    for (let i = 0; i < crystalCount; i++) {
      // Create individual crystal
      const angle = (i / crystalCount) * Math.PI * 2;
      const radius = (Math.floor(i / 6) + 1) * baseSize;
      const height = baseSize * (1 + Math.sin(angle * 3) * 0.5);
      
      const centerX = Math.cos(angle) * radius;
      const centerY = Math.sin(angle) * radius;
      const centerZ = 0;
      
      // Crystal vertices (hexagonal prism)
      const sides = 6;
      const vertexOffset = vertices.length / 3;
      
      // Bottom center
      vertices.push(centerX, centerY, centerZ - height / 2);
      uvs.push(0.5, 0.5);
      
      // Top center
      vertices.push(centerX, centerY, centerZ + height / 2);
      uvs.push(0.5, 0.5);
      
      // Side vertices
      for (let side = 0; side < sides; side++) {
        const sideAngle = (side / sides) * Math.PI * 2;
        const x = centerX + Math.cos(sideAngle) * baseSize * 0.3;
        const y = centerY + Math.sin(sideAngle) * baseSize * 0.3;
        
        // Bottom ring
        vertices.push(x, y, centerZ - height / 2);
        uvs.push((Math.cos(sideAngle) + 1) / 2, 0);
        
        // Top ring
        vertices.push(x, y, centerZ + height / 2);
        uvs.push((Math.cos(sideAngle) + 1) / 2, 1);
        
        // Create faces
        const bottomCenter = vertexOffset;
        const topCenter = vertexOffset + 1;
        const bottomCurrent = vertexOffset + 2 + side * 2;
        const topCurrent = vertexOffset + 3 + side * 2;
        const bottomNext = vertexOffset + 2 + ((side + 1) % sides) * 2;
        const topNext = vertexOffset + 3 + ((side + 1) % sides) * 2;
        
        // Bottom face
        indices.push(bottomCenter, bottomNext, bottomCurrent);
        
        // Top face
        indices.push(topCenter, topCurrent, topNext);
        
        // Side faces
        indices.push(bottomCurrent, topCurrent, bottomNext);
        indices.push(topCurrent, topNext, bottomNext);
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }
}