import * as THREE from 'three';

export class RepTileGenerator {
  /**
   * Generate a square rep-tile with recursive subdivision
   */
  static generateSquareRepTile(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    function addSquare(x: number, y: number, z: number, size: number, currentDepth: number) {
      if (currentDepth <= 0) return;

      const half = size / 2;
      const vertexOffset = vertices.length / 3;

      // Add vertices for this square
      vertices.push(
        x - half, y - half, z,  // bottom-left
        x + half, y - half, z,  // bottom-right
        x + half, y + half, z,  // top-right
        x - half, y + half, z   // top-left
      );

      // Add UVs
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);

      // Add indices for two triangles
      indices.push(
        vertexOffset, vertexOffset + 1, vertexOffset + 2,
        vertexOffset, vertexOffset + 2, vertexOffset + 3
      );

      // Recursive subdivision into 4 smaller squares
      if (currentDepth > 1) {
        const newSize = size * scale * 0.5;
        const offset = size * 0.25;
        
        addSquare(x - offset, y - offset, z + 0.01, newSize, currentDepth - 1);
        addSquare(x + offset, y - offset, z + 0.01, newSize, currentDepth - 1);
        addSquare(x + offset, y + offset, z + 0.01, newSize, currentDepth - 1);
        addSquare(x - offset, y + offset, z + 0.01, newSize, currentDepth - 1);
      }
    }

    addSquare(0, 0, 0, 2, depth);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate a triangle rep-tile with recursive subdivision
   */
  static generateTriangleRepTile(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    function addTriangle(
      x1: number, y1: number, z1: number,
      x2: number, y2: number, z2: number,
      x3: number, y3: number, z3: number,
      currentDepth: number
    ) {
      if (currentDepth <= 0) return;

      const vertexOffset = vertices.length / 3;

      // Add vertices for this triangle
      vertices.push(x1, y1, z1, x2, y2, z2, x3, y3, z3);
      uvs.push(0, 0, 1, 0, 0.5, 1);

      // Add indices
      indices.push(vertexOffset, vertexOffset + 1, vertexOffset + 2);

      // Recursive subdivision into 4 smaller triangles
      if (currentDepth > 1) {
        const mx1 = (x1 + x2) / 2;
        const my1 = (y1 + y2) / 2;
        const mz1 = (z1 + z2) / 2;
        
        const mx2 = (x2 + x3) / 2;
        const my2 = (y2 + y3) / 2;
        const mz2 = (z2 + z3) / 2;
        
        const mx3 = (x3 + x1) / 2;
        const my3 = (y3 + y1) / 2;
        const mz3 = (z3 + z1) / 2;

        const newZ = z1 + 0.01;

        addTriangle(x1, y1, newZ, mx1, my1, newZ, mx3, my3, newZ, currentDepth - 1);
        addTriangle(mx1, my1, newZ, x2, y2, newZ, mx2, my2, newZ, currentDepth - 1);
        addTriangle(mx3, my3, newZ, mx2, my2, newZ, x3, y3, newZ, currentDepth - 1);
        addTriangle(mx1, my1, newZ, mx2, my2, newZ, mx3, my3, newZ, currentDepth - 1);
      }
    }

    const height = Math.sqrt(3);
    addTriangle(-1, -height/3, 0, 1, -height/3, 0, 0, 2*height/3, 0, depth);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }

  /**
   * Generate a sphinx rep-tile (simplified version)
   */
  static generateSphinxRepTile(depth: number, scale: number): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const uvs: number[] = [];

    function addSphinx(x: number, y: number, z: number, size: number, currentDepth: number) {
      if (currentDepth <= 0) return;

      const vertexOffset = vertices.length / 3;

      // Simplified sphinx shape (hexagon-like)
      const angles = [0, Math.PI/3, 2*Math.PI/3, Math.PI, 4*Math.PI/3, 5*Math.PI/3];
      const centerX = x;
      const centerY = y;

      // Center vertex
      vertices.push(centerX, centerY, z);
      uvs.push(0.5, 0.5);

      // Outer vertices
      for (let i = 0; i < angles.length; i++) {
        const px = centerX + Math.cos(angles[i]) * size;
        const py = centerY + Math.sin(angles[i]) * size;
        vertices.push(px, py, z);
        uvs.push((Math.cos(angles[i]) + 1) / 2, (Math.sin(angles[i]) + 1) / 2);
      }

      // Add triangles
      for (let i = 0; i < angles.length; i++) {
        const next = (i + 1) % angles.length;
        indices.push(vertexOffset, vertexOffset + 1 + i, vertexOffset + 1 + next);
      }

      // Recursive subdivision
      if (currentDepth > 1) {
        const newSize = size * scale * 0.5;
        const newZ = z + 0.01;
        
        for (let i = 0; i < angles.length; i++) {
          const px = centerX + Math.cos(angles[i]) * size * 0.5;
          const py = centerY + Math.sin(angles[i]) * size * 0.5;
          addSphinx(px, py, newZ, newSize, currentDepth - 1);
        }
      }
    }

    addSphinx(0, 0, 0, 1, depth);

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return geometry;
  }
}
