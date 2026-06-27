import * as THREE from 'three';
import { FractalStoreState } from '../stores/useFractalStore';
import { RepTileGenerator } from '../geometry/RepTileGenerator';
import { FractalGenerator } from '../geometry/FractalGenerator';
import { TessellationUtils } from '../geometry/TessellationUtils';
import { MetaphysicalShapes } from '../geometry/MetaphysicalShapes';

export class WallpaperExporter {
  static async exportWallpaper(
    fractalState: FractalStoreState,
    width: number,
    height: number
  ): Promise<void> {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#ffffff');

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
      directionalLight.position.set(10, 10, 5);
      directionalLight.castShadow = true;
      scene.add(directionalLight);

      const pointLight = new THREE.PointLight(0xffffff, 0.3);
      pointLight.position.set(-10, -10, -5);
      scene.add(pointLight);

      const geometry = this.generateCurrentGeometry(fractalState);
      const material = new THREE.MeshPhongMaterial({
        color: this.getColor(fractalState.colorScheme),
        transparent: true,
        opacity: 0.8,
        shininess: 100
      });

      const mesh = new THREE.Mesh(geometry, material);

      mesh.rotation.set(
        fractalState.rotation.x,
        fractalState.rotation.y,
        fractalState.rotation.z
      );

      scene.add(mesh);

      if (fractalState.wireframeVisible) {
        const wireframeGeometry = TessellationUtils.generateWireframe(geometry);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
          color: '#ffffff',
          wireframe: true,
          transparent: true,
          opacity: 0.3
        });
        const wireframeMesh = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        wireframeMesh.rotation.copy(mesh.rotation);
        scene.add(wireframeMesh);
      }

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);

      const box = new THREE.Box3().setFromObject(mesh);
      const size = box.getSize(new THREE.Vector3());
      const maxSize = Math.max(size.x, size.y, size.z);
      const distance = maxSize * 2.5;

      camera.position.set(distance * 0.5, distance * 0.3, distance);
      camera.lookAt(box.getCenter(new THREE.Vector3()));

      renderer.render(scene, camera);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `polysculpt_wallpaper_${width}x${height}_${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }, 'image/png', 1.0);

      renderer.dispose();
      geometry.dispose();
      material.dispose();
    } catch (error) {
      console.error('Wallpaper export failed:', error);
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

    return TessellationUtils.addInternalTessellation(
      baseGeometry,
      fractalState.recursionDepth,
      fractalState.symmetry
    );
  }

  private static getColor(scheme: string): string {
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
  }
}
