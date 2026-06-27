import * as THREE from 'three';
import { ProceduralNode } from './NodeSystem';
import { RepTileGenerator } from '../geometry/RepTileGenerator';
import { FractalGenerator } from '../geometry/FractalGenerator';

// Basic geometry input node
export class GeometryInputNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Geometry Input', 'geometry');
    
    this.addOutput('geometry', 'geometry');
    
    this.addParameter('type', 'string', 'cube');
    this.addParameter('size', 'float', 1.0, 0.1, 10.0, 0.1);
    this.addParameter('segments', 'int', 8, 1, 64, 1);
  }

  process(): void {
    const type = this.getParameter('type')?.value as string || 'cube';
    const size = this.getParameter('size')?.value as number || 1.0;
    const segments = this.getParameter('segments')?.value as number || 8;

    let geometry: THREE.BufferGeometry;

    switch (type) {
      case 'cube':
        geometry = new THREE.BoxGeometry(size, size, size);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(size, segments, segments);
        break;
      case 'plane':
        geometry = new THREE.PlaneGeometry(size, size, segments, segments);
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(size, size, size, segments);
        break;
      case 'torus':
        geometry = new THREE.TorusGeometry(size, size * 0.3, segments, segments);
        break;
      default:
        geometry = new THREE.BoxGeometry(size, size, size);
    }

    const output = this.getOutput('geometry');
    if (output) output.value = geometry;
  }
}

// Fractal geometry generator node
export class FractalGeometryNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Fractal Geometry', 'geometry');
    
    this.addOutput('geometry', 'geometry');
    
    this.addParameter('fractal_type', 'string', 'sierpinski');
    this.addParameter('depth', 'int', 3, 1, 6, 1);
    this.addParameter('scale', 'float', 0.8, 0.1, 2.0, 0.1);
  }

  process(): void {
    const fractalType = this.getParameter('fractal_type')?.value as string || 'sierpinski';
    const depth = this.getParameter('depth')?.value as number || 3;
    const scale = this.getParameter('scale')?.value as number || 0.8;

    let geometry: THREE.BufferGeometry;

    switch (fractalType) {
      case 'sierpinski':
        geometry = FractalGenerator.generateSierpinski(depth, scale);
        break;
      case 'menger':
        geometry = FractalGenerator.generateMengerSponge(depth, scale);
        break;
      case 'square_reptile':
        geometry = RepTileGenerator.generateSquareRepTile(depth, scale);
        break;
      case 'triangle_reptile':
        geometry = RepTileGenerator.generateTriangleRepTile(depth, scale);
        break;
      case 'sphinx':
        geometry = RepTileGenerator.generateSphinxRepTile(depth, scale);
        break;
      default:
        geometry = FractalGenerator.generateSierpinski(depth, scale);
    }

    const output = this.getOutput('geometry');
    if (output) output.value = geometry;
  }
}

// Geometry transform node
export class TransformNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Transform', 'geometry');
    
    this.addInput('geometry', 'geometry');
    this.addOutput('transformed_geometry', 'geometry');
    
    this.addParameter('translate_x', 'float', 0.0, -10.0, 10.0, 0.1);
    this.addParameter('translate_y', 'float', 0.0, -10.0, 10.0, 0.1);
    this.addParameter('translate_z', 'float', 0.0, -10.0, 10.0, 0.1);
    this.addParameter('rotate_x', 'float', 0.0, 0.0, Math.PI * 2, 0.1);
    this.addParameter('rotate_y', 'float', 0.0, 0.0, Math.PI * 2, 0.1);
    this.addParameter('rotate_z', 'float', 0.0, 0.0, Math.PI * 2, 0.1);
    this.addParameter('scale_x', 'float', 1.0, 0.1, 5.0, 0.1);
    this.addParameter('scale_y', 'float', 1.0, 0.1, 5.0, 0.1);
    this.addParameter('scale_z', 'float', 1.0, 0.1, 5.0, 0.1);
  }

  process(): void {
    const inputGeometry = this.getInput('geometry')?.value as THREE.BufferGeometry;
    if (!inputGeometry) return;

    const geometry = inputGeometry.clone();
    
    const translateX = this.getParameter('translate_x')?.value as number || 0;
    const translateY = this.getParameter('translate_y')?.value as number || 0;
    const translateZ = this.getParameter('translate_z')?.value as number || 0;
    const rotateX = this.getParameter('rotate_x')?.value as number || 0;
    const rotateY = this.getParameter('rotate_y')?.value as number || 0;
    const rotateZ = this.getParameter('rotate_z')?.value as number || 0;
    const scaleX = this.getParameter('scale_x')?.value as number || 1;
    const scaleY = this.getParameter('scale_y')?.value as number || 1;
    const scaleZ = this.getParameter('scale_z')?.value as number || 1;

    // Apply transformations
    const matrix = new THREE.Matrix4();
    
    // Translation
    const translationMatrix = new THREE.Matrix4().makeTranslation(translateX, translateY, translateZ);
    matrix.multiply(translationMatrix);
    
    // Rotation
    const rotationMatrix = new THREE.Matrix4().makeRotationFromEuler(
      new THREE.Euler(rotateX, rotateY, rotateZ)
    );
    matrix.multiply(rotationMatrix);
    
    // Scale
    const scaleMatrix = new THREE.Matrix4().makeScale(scaleX, scaleY, scaleZ);
    matrix.multiply(scaleMatrix);

    geometry.applyMatrix4(matrix);
    geometry.computeVertexNormals();

    const output = this.getOutput('transformed_geometry');
    if (output) output.value = geometry;
  }
}

// Geometry merge node
export class MergeNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Merge Geometry', 'geometry');
    
    this.addInput('geometry_a', 'geometry');
    this.addInput('geometry_b', 'geometry');
    this.addOutput('merged_geometry', 'geometry');
    
    this.addParameter('merge_method', 'string', 'union');
  }

  process(): void {
    const geometryA = this.getInput('geometry_a')?.value as THREE.BufferGeometry;
    const geometryB = this.getInput('geometry_b')?.value as THREE.BufferGeometry;
    
    if (!geometryA || !geometryB) return;

    const mergeMethod = this.getParameter('merge_method')?.value as string || 'union';
    
    // Simple geometry merging (union only for now)
    const mergedGeometry = new THREE.BufferGeometry();
    
    const positionsA = geometryA.getAttribute('position').array as Float32Array;
    const positionsB = geometryB.getAttribute('position').array as Float32Array;
    const indicesA = geometryA.getIndex()?.array || [];
    const indicesB = geometryB.getIndex()?.array || [];
    
    const mergedPositions = new Float32Array(positionsA.length + positionsB.length);
    mergedPositions.set(positionsA);
    mergedPositions.set(positionsB, positionsA.length);
    
    const mergedIndices: number[] = [];
    mergedIndices.push(...Array.from(indicesA));
    const offsetIndices = Array.from(indicesB).map(index => index + positionsA.length / 3);
    mergedIndices.push(...offsetIndices);
    
    mergedGeometry.setAttribute('position', new THREE.BufferAttribute(mergedPositions, 3));
    mergedGeometry.setIndex(mergedIndices);
    mergedGeometry.computeVertexNormals();

    const output = this.getOutput('merged_geometry');
    if (output) output.value = mergedGeometry;
  }
}