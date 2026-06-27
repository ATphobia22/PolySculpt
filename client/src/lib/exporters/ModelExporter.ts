import * as THREE from 'three';
import { FractalStoreState } from '../stores/useFractalStore';
import { RepTileGenerator } from '../geometry/RepTileGenerator';
import { FractalGenerator } from '../geometry/FractalGenerator';
import { TessellationUtils } from '../geometry/TessellationUtils';
import { MetaphysicalShapes } from '../geometry/MetaphysicalShapes';

export class ModelExporter {
  static async exportModel(fractalState: FractalStoreState, format: 'obj' | 'stl'): Promise<void> {
    try {
      const scene = new THREE.Scene();
      const geometry = this.generateCurrentGeometry(fractalState);
      const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      let exportData: string;
      let filename: string;
      let mimeType: string;

      if (format === 'obj') {
        exportData = this.exportOBJ(mesh);
        filename = `fractal_${Date.now()}.obj`;
        mimeType = 'text/plain';
      } else if (format === 'stl') {
        exportData = this.exportSTL(geometry);
        filename = `fractal_${Date.now()}.stl`;
        mimeType = 'application/octet-stream';
      } else {
        throw new Error('Unsupported export format');
      }

      this.downloadFile(exportData, filename, mimeType);
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }

  private static generateCurrentGeometry(fractalState: FractalStoreState): THREE.BufferGeometry {
    let baseGeometry: THREE.BufferGeometry;

    switch (fractalState.shape) {
      case 'reptile':
        baseGeometry = RepTileGenerator.generateSquareRepTile(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'triangle':
        baseGeometry = RepTileGenerator.generateTriangleRepTile(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'sphinx':
        baseGeometry = RepTileGenerator.generateSphinxRepTile(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'sierpinski':
        baseGeometry = FractalGenerator.generateSierpinski(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'menger':
        baseGeometry = FractalGenerator.generateMengerSponge(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'lotus':
        baseGeometry = MetaphysicalShapes.generateLotusMandala(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'spiral':
        baseGeometry = MetaphysicalShapes.generateGoldenSpiral(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'flower':
        baseGeometry = MetaphysicalShapes.generateFlowerOfLife(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'torus':
        baseGeometry = MetaphysicalShapes.generateCosmicTorus(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      case 'crystal':
        baseGeometry = MetaphysicalShapes.generateCrystalMatrix(fractalState.recursionDepth, fractalState.scaleFactor);
        break;
      default:
        baseGeometry = RepTileGenerator.generateSquareRepTile(fractalState.recursionDepth, fractalState.scaleFactor);
    }

    const tessellatedGeometry = TessellationUtils.addInternalTessellation(
      baseGeometry,
      fractalState.recursionDepth,
      fractalState.symmetry
    );

    return tessellatedGeometry;
  }

  private static exportOBJ(mesh: THREE.Mesh): string {
    const geometry = mesh.geometry;
    const positions = geometry.getAttribute('position').array;
    const indices = geometry.getIndex()?.array;

    let objString = '# PolySculpt OBJ Export\n';
    objString += '# Generated on ' + new Date().toISOString() + '\n\n';

    for (let i = 0; i < positions.length; i += 3) {
      objString += `v ${positions[i]} ${positions[i + 1]} ${positions[i + 2]}\n`;
    }

    objString += '\n';

    if (indices) {
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] + 1;
        const b = indices[i + 1] + 1;
        const c = indices[i + 2] + 1;
        objString += `f ${a} ${b} ${c}\n`;
      }
    }

    return objString;
  }

  private static exportSTL(geometry: THREE.BufferGeometry): string {
    const positions = geometry.getAttribute('position').array;
    const indices = geometry.getIndex()?.array;
    const normals = geometry.getAttribute('normal').array;

    let stlString = 'solid fractal\n';

    if (indices) {
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i] * 3;
        const b = indices[i + 1] * 3;
        const c = indices[i + 2] * 3;

        const nx = normals[a] || 0;
        const ny = normals[a + 1] || 0;
        const nz = normals[a + 2] || 1;

        stlString += `  facet normal ${nx} ${ny} ${nz}\n`;
        stlString += '    outer loop\n';
        stlString += `      vertex ${positions[a]} ${positions[a + 1]} ${positions[a + 2]}\n`;
        stlString += `      vertex ${positions[b]} ${positions[b + 1]} ${positions[b + 2]}\n`;
        stlString += `      vertex ${positions[c]} ${positions[c + 1]} ${positions[c + 2]}\n`;
        stlString += '    endloop\n';
        stlString += '  endfacet\n';
      }
    }

    stlString += 'endsolid fractal\n';
    return stlString;
  }

  private static downloadFile(data: string, filename: string, mimeType: string): void {
    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }
}
