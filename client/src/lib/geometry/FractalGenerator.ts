import * as THREE from 'three';

export class FractalGenerator {
  /**
   * Generate Sierpinski triangle fractal
   */
  static generateSierpinski(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    function addSierpinskiTriangle(
      x1: number, y1: number, z: number,
      x2: number, y2: number,
      x3: number, y3: number,
      currentDepth: number
    ) {
      if (currentDepth <= 0) {
        // Add the triangle
        const vertexOffset = vertices.length / 3;
        vertices.push(x1, y1, z, x2, y2, z, x3, y3, z);
        uvs.push(0, 0, 1, 0, 0.5, 1);
        indices.push(vertexOffset, vertexOffset + 1, vertexOffset + 2);
        return;
      }

      // Calculate midpoints
      const mx1 = (x1 + x2) / 2;
      const my1 = (y1 + y2) / 2;
      const mx2 = (x2 + x3) / 2;
      const my2 = (y2 + y3) / 2;
      const mx3 = (x3 + x1) / 2;
      const my3 = (y3 + y1) / 2;

      // Recursive calls for three smaller triangles
      const newZ = z + 0.01;
      addSierpinskiTriangle(x1, y1, newZ, mx1, my1, mx3, my3, currentDepth - 1);
      addSierpinskiTriangle(mx1, my1, newZ, x2, y2, mx2, my2, currentDepth - 1);
      addSierpinskiTriangle(mx3, my3, newZ, mx2, my2, x3, y3, currentDepth - 1);
    }

    const height = Math.sqrt(3) * scale;
    addSierpinskiTriangle(-scale, -height/3, 0, scale, -height/3, 0, 2*height/3, depth);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate Menger sponge fractal
   */
  static generateMengerSponge(depth: number, scale: number): THREE.BufferGeometry {
    const safeDepth = Math.min(depth, 4);
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    function addCube(x: number, y: number, z: number, size: number, currentDepth: number) {
      if (currentDepth <= 0) {
        // Add a simple cube
        const vertexOffset = vertices.length / 3;
        const half = size / 2;

        // Cube vertices
        const cubeVertices = [
          x - half, y - half, z - half,  // 0
          x + half, y - half, z - half,  // 1
          x + half, y + half, z - half,  // 2
          x - half, y + half, z - half,  // 3
          x - half, y - half, z + half,  // 4
          x + half, y - half, z + half,  // 5
          x + half, y + half, z + half,  // 6
          x - half, y + half, z + half   // 7
        ];

        vertices.push(...cubeVertices);

        // Add UVs (simplified)
        for (let i = 0; i < 8; i++) {
          uvs.push(0, 0);
        }

        // Cube faces (12 triangles)
        const faces = [
          0, 1, 2, 0, 2, 3, // front
          4, 7, 6, 4, 6, 5, // back
          0, 4, 5, 0, 5, 1, // bottom
          2, 6, 7, 2, 7, 3, // top
          0, 3, 7, 0, 7, 4, // left
          1, 5, 6, 1, 6, 2  // right
        ];

        for (let i = 0; i < faces.length; i++) {
          indices.push(vertexOffset + faces[i]);
        }

        return;
      }

      // Menger sponge subdivision
      const newSize = size * scale / 3;
      const offset = newSize;

      // Create 20 smaller cubes (27 - 7 removed for cross pattern)
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          for (let k = 0; k < 3; k++) {
            // Skip center cross pattern
            const centerCount = (i === 1 ? 1 : 0) + (j === 1 ? 1 : 0) + (k === 1 ? 1 : 0);
            if (centerCount >= 2) continue;

            const newX = x + (i - 1) * offset;
            const newY = y + (j - 1) * offset;
            const newZ = z + (k - 1) * offset;

            addCube(newX, newY, newZ, newSize, currentDepth - 1);
          }
        }
      }
    }

    addCube(0, 0, 0, 2 * scale, safeDepth);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate Dragon curve (2D fractal)
   */
  static generateDragonCurve(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    
    function dragonCurve(x1: number, y1: number, x2: number, y2: number, currentDepth: number, direction: number) {
      if (currentDepth <= 0) {
        vertices.push(x1, y1, 0, x2, y2, 0);
        return;
      }

      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      
      const dx = x2 - x1;
      const dy = y2 - y1;
      
      const newX = midX + direction * dy / 2;
      const newY = midY - direction * dx / 2;

      dragonCurve(x1, y1, newX, newY, currentDepth - 1, 1);
      dragonCurve(newX, newY, x2, y2, currentDepth - 1, -1);
    }

    dragonCurve(-scale, 0, scale, 0, depth, 1);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    
    return geometry;
  }
}
