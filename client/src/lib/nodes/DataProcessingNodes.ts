import * as THREE from 'three';
import { ProceduralNode } from './NodeSystem';

// Device information processor
export class DeviceInfoNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Device Info', 'data');
    
    this.addOutput('screen_resolution', 'vector3');
    this.addOutput('device_pixel_ratio', 'number');
    this.addOutput('orientation', 'data');
    this.addOutput('user_agent', 'data');
    this.addOutput('battery_info', 'data');
    this.addOutput('network_info', 'data');
    
    this.addParameter('auto_update', 'bool', true);
    this.addParameter('update_frequency', 'float', 1.0, 0.1, 10.0, 0.1);
  }

  async process(): Promise<void> {
    // Screen information
    const screenResolution = new THREE.Vector3(
      window.screen.width,
      window.screen.height,
      window.devicePixelRatio
    );
    
    // Device orientation
    const orientation = window.screen.orientation?.type || 'unknown';
    
    // User agent
    const userAgent = navigator.userAgent;
    
    // Battery information (if available)
    let batteryInfo = null;
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery();
        batteryInfo = {
          level: battery.level,
          charging: battery.charging,
          chargingTime: battery.chargingTime,
          dischargingTime: battery.dischargingTime
        };
      } catch (e) {
        batteryInfo = { error: 'Battery API not available' };
      }
    }

    // Network information (if available)
    let networkInfo = null;
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      networkInfo = {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }

    // Update outputs
    const resolutionOutput = this.getOutput('screen_resolution');
    const pixelRatioOutput = this.getOutput('device_pixel_ratio');
    const orientationOutput = this.getOutput('orientation');
    const userAgentOutput = this.getOutput('user_agent');
    const batteryOutput = this.getOutput('battery_info');
    const networkOutput = this.getOutput('network_info');

    if (resolutionOutput) resolutionOutput.value = screenResolution;
    if (pixelRatioOutput) pixelRatioOutput.value = window.devicePixelRatio;
    if (orientationOutput) orientationOutput.value = orientation;
    if (userAgentOutput) userAgentOutput.value = userAgent;
    if (batteryOutput) batteryOutput.value = batteryInfo;
    if (networkOutput) networkOutput.value = networkInfo;
  }
}

// Real-time sensor data processor (accelerometer, gyroscope)
export class SensorDataNode extends ProceduralNode {
  private accelerometer: any = null;
  private gyroscope: any = null;
  private isListening: boolean = false;

  constructor(id: string) {
    super(id, 'Sensor Data', 'data');
    
    this.addOutput('acceleration', 'vector3');
    this.addOutput('rotation_rate', 'vector3');
    this.addOutput('orientation', 'vector3');
    this.addOutput('motion_intensity', 'number');
    
    this.addParameter('sensitivity', 'float', 1.0, 0.1, 5.0, 0.1);
    this.addParameter('smoothing', 'float', 0.8, 0.0, 1.0, 0.01);
    this.addParameter('enable_acceleration', 'bool', true);
    this.addParameter('enable_rotation', 'bool', true);
  }

  async process(): Promise<void> {
    if (!this.isListening) {
      await this.startListening();
    }

    const sensitivity = this.getParameter('sensitivity')?.value as number || 1.0;
    const smoothing = this.getParameter('smoothing')?.value as number || 0.8;

    // Update outputs with current sensor values
    const accelerationOutput = this.getOutput('acceleration');
    const rotationOutput = this.getOutput('rotation_rate');
    const orientationOutput = this.getOutput('orientation');
    const intensityOutput = this.getOutput('motion_intensity');

    if (accelerationOutput && this.accelerometer) {
      accelerationOutput.value = new THREE.Vector3(
        this.accelerometer.x * sensitivity,
        this.accelerometer.y * sensitivity,
        this.accelerometer.z * sensitivity
      );
    }

    if (rotationOutput && this.gyroscope) {
      rotationOutput.value = new THREE.Vector3(
        this.gyroscope.alpha,
        this.gyroscope.beta,
        this.gyroscope.gamma
      );
    }

    // Calculate motion intensity
    if (intensityOutput && this.accelerometer) {
      const intensity = Math.sqrt(
        this.accelerometer.x * this.accelerometer.x +
        this.accelerometer.y * this.accelerometer.y +
        this.accelerometer.z * this.accelerometer.z
      );
      intensityOutput.value = intensity * sensitivity;
    }
  }

  private async startListening(): Promise<void> {
    try {
      if ('DeviceMotionEvent' in window) {
        window.addEventListener('devicemotion', (event) => {
          if (event.acceleration) {
            this.accelerometer = {
              x: event.acceleration.x || 0,
              y: event.acceleration.y || 0,
              z: event.acceleration.z || 0
            };
          }
        });
      }

      if ('DeviceOrientationEvent' in window) {
        window.addEventListener('deviceorientation', (event) => {
          this.gyroscope = {
            alpha: event.alpha || 0,
            beta: event.beta || 0,
            gamma: event.gamma || 0
          };
        });
      }

      this.isListening = true;
    } catch (error) {
      console.warn('Sensor access not available:', error);
    }
  }
}

// Audio analysis processor
export class AudioAnalysisNode extends ProceduralNode {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private source: MediaStreamAudioSourceNode | null = null;

  constructor(id: string) {
    super(id, 'Audio Analysis', 'data');
    
    this.addOutput('frequency_data', 'data');
    this.addOutput('time_domain_data', 'data');
    this.addOutput('volume', 'number');
    this.addOutput('dominant_frequency', 'number');
    this.addOutput('spectral_centroid', 'number');
    
    this.addParameter('fft_size', 'int', 2048, 256, 32768, 256);
    this.addParameter('smoothing', 'float', 0.8, 0.0, 1.0, 0.01);
    this.addParameter('enable_microphone', 'bool', false);
  }

  async process(): Promise<void> {
    const enableMic = this.getParameter('enable_microphone')?.value as boolean;
    
    if (enableMic && !this.audioContext) {
      await this.initAudio();
    }

    if (this.analyser && this.dataArray) {
      // Get frequency data
      this.analyser.getByteFrequencyData(this.dataArray);
      const frequencyData = Array.from(this.dataArray);

      // Get time domain data
      const timeDataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteTimeDomainData(timeDataArray);
      const timeData = Array.from(timeDataArray);

      // Calculate volume (RMS)
      const rms = Math.sqrt(
        timeData.reduce((sum, value) => sum + Math.pow((value - 128) / 128, 2), 0) / timeData.length
      );

      // Find dominant frequency
      let maxIndex = 0;
      let maxValue = 0;
      for (let i = 0; i < frequencyData.length; i++) {
        if (frequencyData[i] > maxValue) {
          maxValue = frequencyData[i];
          maxIndex = i;
        }
      }
      const dominantFreq = (maxIndex * this.audioContext!.sampleRate) / (2 * this.analyser.fftSize);

      // Calculate spectral centroid
      let weightedSum = 0;
      let magnitudeSum = 0;
      for (let i = 0; i < frequencyData.length; i++) {
        const frequency = (i * this.audioContext!.sampleRate) / (2 * this.analyser.fftSize);
        weightedSum += frequency * frequencyData[i];
        magnitudeSum += frequencyData[i];
      }
      const spectralCentroid = magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;

      // Update outputs
      const freqOutput = this.getOutput('frequency_data');
      const timeOutput = this.getOutput('time_domain_data');
      const volumeOutput = this.getOutput('volume');
      const domFreqOutput = this.getOutput('dominant_frequency');
      const centroidOutput = this.getOutput('spectral_centroid');

      if (freqOutput) freqOutput.value = frequencyData;
      if (timeOutput) timeOutput.value = timeData;
      if (volumeOutput) volumeOutput.value = rms;
      if (domFreqOutput) domFreqOutput.value = dominantFreq;
      if (centroidOutput) centroidOutput.value = spectralCentroid;
    }
  }

  private async initAudio(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.source = this.audioContext.createMediaStreamSource(stream);
      
      this.analyser = this.audioContext.createAnalyser();
      const fftSize = this.getParameter('fft_size')?.value as number || 2048;
      const smoothing = this.getParameter('smoothing')?.value as number || 0.8;
      
      this.analyser.fftSize = fftSize;
      this.analyser.smoothingTimeConstant = smoothing;
      
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      
      this.source.connect(this.analyser);
    } catch (error) {
      console.warn('Audio access denied:', error);
    }
  }
}

// Fractal data extractor
export class FractalDataNode extends ProceduralNode {
  constructor(id: string) {
    super(id, 'Fractal Data', 'data');
    
    this.addInput('geometry', 'geometry');
    this.addOutput('vertex_count', 'number');
    this.addOutput('face_count', 'number');
    this.addOutput('bounding_box', 'vector3');
    this.addOutput('surface_area', 'number');
    this.addOutput('complexity_measure', 'number');
    this.addOutput('self_similarity_index', 'number');
    
    this.addParameter('analysis_depth', 'int', 3, 1, 10, 1);
  }

  process(): void {
    const inputGeometry = this.getInput('geometry')?.value as THREE.BufferGeometry;
    if (!inputGeometry) return;

    // Basic geometry statistics
    const positions = inputGeometry.getAttribute('position');
    const vertexCount = positions ? positions.count : 0;
    
    const indices = inputGeometry.getIndex();
    const faceCount = indices ? indices.count / 3 : 0;

    // Bounding box
    inputGeometry.computeBoundingBox();
    const boundingBox = inputGeometry.boundingBox;
    const boxSize = boundingBox ? 
      new THREE.Vector3(
        boundingBox.max.x - boundingBox.min.x,
        boundingBox.max.y - boundingBox.min.y,
        boundingBox.max.z - boundingBox.min.z
      ) : new THREE.Vector3();

    // Approximate surface area calculation
    let surfaceArea = 0;
    if (positions && indices) {
      const posArray = positions.array as Float32Array;
      const indArray = indices.array;
      
      for (let i = 0; i < indArray.length; i += 3) {
        const i1 = indArray[i] * 3;
        const i2 = indArray[i + 1] * 3;
        const i3 = indArray[i + 2] * 3;
        
        const v1 = new THREE.Vector3(posArray[i1], posArray[i1 + 1], posArray[i1 + 2]);
        const v2 = new THREE.Vector3(posArray[i2], posArray[i2 + 1], posArray[i2 + 2]);
        const v3 = new THREE.Vector3(posArray[i3], posArray[i3 + 1], posArray[i3 + 2]);
        
        const side1 = v2.clone().sub(v1);
        const side2 = v3.clone().sub(v1);
        const cross = side1.cross(side2);
        surfaceArea += cross.length() * 0.5;
      }
    }

    // Complexity measure (vertices per unit volume)
    const volume = boxSize.x * boxSize.y * boxSize.z;
    const complexityMeasure = volume > 0 ? vertexCount / volume : 0;

    // Self-similarity index (simplified fractal dimension estimation)
    let selfSimilarityIndex = 1.0;
    if (positions) {
      const analysisDepth = this.getParameter('analysis_depth')?.value as number || 3;
      selfSimilarityIndex = this.calculateFractalDimension(positions.array as Float32Array, analysisDepth);
    }

    // Update outputs
    const vertexOutput = this.getOutput('vertex_count');
    const faceOutput = this.getOutput('face_count');
    const boxOutput = this.getOutput('bounding_box');
    const areaOutput = this.getOutput('surface_area');
    const complexityOutput = this.getOutput('complexity_measure');
    const similarityOutput = this.getOutput('self_similarity_index');

    if (vertexOutput) vertexOutput.value = vertexCount;
    if (faceOutput) faceOutput.value = faceCount;
    if (boxOutput) boxOutput.value = boxSize;
    if (areaOutput) areaOutput.value = surfaceArea;
    if (complexityOutput) complexityOutput.value = complexityMeasure;
    if (similarityOutput) similarityOutput.value = selfSimilarityIndex;
  }

  private calculateFractalDimension(positions: Float32Array, depth: number): number {
    // Simplified box-counting method for fractal dimension
    const scales: number[] = [];
    const counts: number[] = [];
    
    for (let level = 1; level <= depth; level++) {
      const scale = Math.pow(0.5, level);
      scales.push(Math.log(1 / scale));
      
      // Count occupied boxes at this scale
      const boxSize = scale;
      const boxes = new Set<string>();
      
      for (let i = 0; i < positions.length; i += 3) {
        const x = Math.floor(positions[i] / boxSize);
        const y = Math.floor(positions[i + 1] / boxSize);
        const z = Math.floor(positions[i + 2] / boxSize);
        boxes.add(`${x},${y},${z}`);
      }
      
      counts.push(Math.log(boxes.size));
    }
    
    // Linear regression to find fractal dimension
    if (scales.length < 2) return 1.0;
    
    const n = scales.length;
    const sumX = scales.reduce((a, b) => a + b, 0);
    const sumY = counts.reduce((a, b) => a + b, 0);
    const sumXY = scales.reduce((sum, x, i) => sum + x * counts[i], 0);
    const sumXX = scales.reduce((sum, x) => sum + x * x, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return Math.max(1.0, Math.min(3.0, Math.abs(slope))); // Clamp between 1 and 3
  }
}