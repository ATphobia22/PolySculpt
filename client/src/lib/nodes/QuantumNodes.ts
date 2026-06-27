import * as THREE from 'three';
import { ProceduralNode } from './NodeSystem';

// Quantum-inspired wave function collapse node
export class QuantumCollapseNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Quantum Collapse', 'quantum');
    
    this.addInput('geometry', 'geometry');
    this.addInput('probability', 'number', 0.5);
    this.addOutput('collapsed_geometry', 'geometry');
    
    this.addParameter('states', 'int', 8, 2, 32, 1);
    this.addParameter('coherence', 'float', 0.8, 0.0, 1.0, 0.01);
    this.addParameter('entanglement', 'float', 0.3, 0.0, 1.0, 0.01);
  }

  process(): void {
    const inputGeometry = this.getInput('geometry')?.value as THREE.BufferGeometry;
    const probability = this.getInput('probability')?.value as number || 0.5;
    const states = this.getParameter('states')?.value as number || 8;
    const coherence = this.getParameter('coherence')?.value as number || 0.8;
    const entanglement = this.getParameter('entanglement')?.value as number || 0.3;

    if (!inputGeometry) return;

    const geometry = inputGeometry.clone();
    const positions = geometry.getAttribute('position').array as Float32Array;
    const newPositions = new Float32Array(positions.length);

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];

      // Quantum superposition calculation
      let collapsedX = 0;
      let collapsedY = 0;
      let collapsedZ = 0;

      for (let state = 0; state < states; state++) {
        const phase = (state / states) * Math.PI * 2;
        const amplitude = Math.exp(-Math.pow(state - states/2, 2) / (2 * coherence * states));
        
        // Entangled position modifications
        const entangledPhase = phase * entanglement;
        const stateX = x + Math.cos(phase + entangledPhase) * amplitude * 0.1;
        const stateY = y + Math.sin(phase + entangledPhase) * amplitude * 0.1;
        const stateZ = z + Math.cos(phase * 2 + entangledPhase) * amplitude * 0.05;

        // Wave function collapse based on probability
        const collapseWeight = Math.exp(-Math.abs(state - probability * states));
        collapsedX += stateX * collapseWeight;
        collapsedY += stateY * collapseWeight;
        collapsedZ += stateZ * collapseWeight;
      }

      // Normalize
      const totalWeight = states;
      newPositions[i] = collapsedX / totalWeight;
      newPositions[i + 1] = collapsedY / totalWeight;
      newPositions[i + 2] = collapsedZ / totalWeight;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(newPositions, 3));
    geometry.computeVertexNormals();

    const output = this.getOutput('collapsed_geometry');
    if (output) output.value = geometry;
  }
}

// Quantum interference pattern generator
export class QuantumInterferenceNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Quantum Interference', 'quantum');
    
    this.addInput('geometry', 'geometry');
    this.addInput('frequency1', 'number', 1.0);
    this.addInput('frequency2', 'number', 1.5);
    this.addOutput('interference_geometry', 'geometry');
    
    this.addParameter('amplitude', 'float', 0.2, 0.0, 1.0, 0.01);
    this.addParameter('phase_shift', 'float', 0.0, 0.0, Math.PI * 2, 0.1);
    this.addParameter('constructive_bias', 'float', 0.5, 0.0, 1.0, 0.01);
  }

  process(): void {
    const inputGeometry = this.getInput('geometry')?.value as THREE.BufferGeometry;
    const freq1 = this.getInput('frequency1')?.value as number || 1.0;
    const freq2 = this.getInput('frequency2')?.value as number || 1.5;
    const amplitude = this.getParameter('amplitude')?.value as number || 0.2;
    const phaseShift = this.getParameter('phase_shift')?.value as number || 0.0;
    const constructiveBias = this.getParameter('constructive_bias')?.value as number || 0.5;

    if (!inputGeometry) return;

    const geometry = inputGeometry.clone();
    const positions = geometry.getAttribute('position').array as Float32Array;
    const newPositions = new Float32Array(positions.length);

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];

      const distance = Math.sqrt(x * x + y * y);
      
      // Two quantum wave sources
      const wave1 = Math.sin(distance * freq1 + phaseShift);
      const wave2 = Math.sin(distance * freq2 + phaseShift + Math.PI / 4);
      
      // Interference pattern
      const interference = (wave1 + wave2) / 2;
      const constructive = Math.abs(interference) > constructiveBias;
      const finalAmplitude = constructive ? interference * amplitude : interference * amplitude * 0.3;

      newPositions[i] = x;
      newPositions[i + 1] = y;
      newPositions[i + 2] = z + finalAmplitude;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(newPositions, 3));
    geometry.computeVertexNormals();

    const output = this.getOutput('interference_geometry');
    if (output) output.value = geometry;
  }
}

// Quantum entanglement correlator
export class QuantumEntanglementNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Quantum Entanglement', 'quantum');
    
    this.addInput('geometry_a', 'geometry');
    this.addInput('geometry_b', 'geometry');
    this.addInput('entanglement_strength', 'number', 0.7);
    this.addOutput('entangled_geometry_a', 'geometry');
    this.addOutput('entangled_geometry_b', 'geometry');
    
    this.addParameter('correlation_type', 'string', 'position');
    this.addParameter('spooky_distance', 'float', 2.0, 0.1, 10.0, 0.1);
  }

  process(): void {
    const geometryA = this.getInput('geometry_a')?.value as THREE.BufferGeometry;
    const geometryB = this.getInput('geometry_b')?.value as THREE.BufferGeometry;
    const entanglementStrength = this.getInput('entanglement_strength')?.value as number || 0.7;
    const spookyDistance = this.getParameter('spooky_distance')?.value as number || 2.0;

    if (!geometryA || !geometryB) return;

    const geoA = geometryA.clone();
    const geoB = geometryB.clone();
    
    const positionsA = geoA.getAttribute('position').array as Float32Array;
    const positionsB = geoB.getAttribute('position').array as Float32Array;
    
    const minLength = Math.min(positionsA.length, positionsB.length);

    for (let i = 0; i < minLength; i += 3) {
      const xa = positionsA[i];
      const ya = positionsA[i + 1];
      const za = positionsA[i + 2];
      
      const xb = positionsB[i];
      const yb = positionsB[i + 1];
      const zb = positionsB[i + 2];

      // Calculate entanglement correlation
      const distance = Math.sqrt(Math.pow(xa - xb, 2) + Math.pow(ya - yb, 2) + Math.pow(za - zb, 2));
      const entanglementFactor = Math.exp(-distance / spookyDistance) * entanglementStrength;

      // Quantum correlation - when one changes, the other responds instantly
      const correlationX = (xa - xb) * entanglementFactor;
      const correlationY = (ya - yb) * entanglementFactor;
      const correlationZ = (za - zb) * entanglementFactor;

      // Apply anti-correlated changes (spooky action at a distance)
      positionsA[i] = xa - correlationX * 0.5;
      positionsA[i + 1] = ya - correlationY * 0.5;
      positionsA[i + 2] = za - correlationZ * 0.5;

      positionsB[i] = xb + correlationX * 0.5;
      positionsB[i + 1] = yb + correlationY * 0.5;
      positionsB[i + 2] = zb + correlationZ * 0.5;
    }

    geoA.setAttribute('position', new THREE.BufferAttribute(positionsA, 3));
    geoB.setAttribute('position', new THREE.BufferAttribute(positionsB, 3));
    geoA.computeVertexNormals();
    geoB.computeVertexNormals();

    const outputA = this.getOutput('entangled_geometry_a');
    const outputB = this.getOutput('entangled_geometry_b');
    if (outputA) outputA.value = geoA;
    if (outputB) outputB.value = geoB;
  }
}

// Quantum field generator
export class QuantumFieldNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Quantum Field', 'quantum');
    
    this.addInput('seed_position', 'vector3', new THREE.Vector3(0, 0, 0));
    this.addOutput('field_geometry', 'geometry');
    this.addOutput('field_data', 'data');
    
    this.addParameter('field_size', 'float', 5.0, 1.0, 20.0, 0.1);
    this.addParameter('resolution', 'int', 64, 8, 256, 1);
    this.addParameter('quantum_fluctuations', 'float', 0.1, 0.0, 1.0, 0.01);
    this.addParameter('zero_point_energy', 'float', 0.05, 0.0, 0.5, 0.01);
  }

  process(): void {
    const seedPosition = this.getInput('seed_position')?.value as THREE.Vector3 || new THREE.Vector3();
    const fieldSize = this.getParameter('field_size')?.value as number || 5.0;
    const resolution = this.getParameter('resolution')?.value as number || 64;
    const fluctuations = this.getParameter('quantum_fluctuations')?.value as number || 0.1;
    const zeroPointEnergy = this.getParameter('zero_point_energy')?.value as number || 0.05;

    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const indices: number[] = [];
    const fieldData: number[] = [];

    const step = fieldSize / resolution;
    const halfSize = fieldSize / 2;

    for (let x = 0; x <= resolution; x++) {
      for (let y = 0; y <= resolution; y++) {
        const worldX = -halfSize + x * step + seedPosition.x;
        const worldY = -halfSize + y * step + seedPosition.y;

        // Quantum field calculation with vacuum fluctuations
        const distance = Math.sqrt(worldX * worldX + worldY * worldY);
        const baseField = Math.exp(-distance / fieldSize) + zeroPointEnergy;
        
        // Add quantum fluctuations (uncertainty principle)
        const quantumNoise = (Math.random() - 0.5) * 2 * fluctuations;
        const fieldValue = baseField + quantumNoise;
        
        const worldZ = fieldValue + seedPosition.z;

        vertices.push(worldX, worldY, worldZ);
        fieldData.push(fieldValue);

        // Create triangular mesh
        if (x < resolution && y < resolution) {
          const current = x * (resolution + 1) + y;
          const next = current + 1;
          const below = (x + 1) * (resolution + 1) + y;
          const belowNext = below + 1;

          indices.push(current, next, below);
          indices.push(next, belowNext, below);
        }
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const geometryOutput = this.getOutput('field_geometry');
    const dataOutput = this.getOutput('field_data');
    if (geometryOutput) geometryOutput.value = geometry;
    if (dataOutput) dataOutput.value = fieldData;
  }
}