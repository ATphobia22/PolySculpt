import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { NodeSystem, ProceduralNode } from '../lib/nodes/NodeSystem';
import { QuantumCollapseNode, QuantumInterferenceNode, QuantumEntanglementNode, QuantumFieldNode } from '../lib/nodes/QuantumNodes';
import { DeviceInfoNode, SensorDataNode, AudioAnalysisNode, FractalDataNode } from '../lib/nodes/DataProcessingNodes';
import { GeometryInputNode, FractalGeometryNode, TransformNode, MergeNode } from '../lib/nodes/GeometryNodes';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import * as THREE from 'three';

interface NodeGraphProps {
  onGeometryUpdate: (geometry: THREE.BufferGeometry) => void;
}

const NodeGraph: React.FC<NodeGraphProps> = ({ onGeometryUpdate }) => {
  const [nodeSystem] = useState(() => NodeSystem.getInstance());
  const [selectedNode, setSelectedNode] = useState<ProceduralNode | null>(null);
  const [nodes, setNodes] = useState<ProceduralNode[]>([]);
  const [isNodeGraphVisible, setIsNodeGraphVisible] = useState(false);

  useEffect(() => {
    const updateNodes = () => setNodes(nodeSystem.getNodes());
    updateNodes();
    
    // Auto-cook system every frame
    const cookInterval = setInterval(() => {
      nodeSystem.cookAll();
      updateNodes();
    }, 100);

    return () => clearInterval(cookInterval);
  }, [nodeSystem]);

  const createNode = useCallback((type: string) => {
    const id = `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    let node: ProceduralNode;

    switch (type) {
      case 'geometry_input':
        node = new GeometryInputNode(id);
        break;
      case 'fractal_geometry':
        node = new FractalGeometryNode(id);
        break;
      case 'transform':
        node = new TransformNode(id);
        break;
      case 'merge':
        node = new MergeNode(id);
        break;
      case 'quantum_collapse':
        node = new QuantumCollapseNode(id);
        break;
      case 'quantum_interference':
        node = new QuantumInterferenceNode(id);
        break;
      case 'quantum_entanglement':
        node = new QuantumEntanglementNode(id);
        break;
      case 'quantum_field':
        node = new QuantumFieldNode(id);
        break;
      case 'device_info':
        node = new DeviceInfoNode(id);
        break;
      case 'sensor_data':
        node = new SensorDataNode(id);
        break;
      case 'audio_analysis':
        node = new AudioAnalysisNode(id);
        break;
      case 'fractal_data':
        node = new FractalDataNode(id);
        break;
      default:
        return;
    }

    node.position = {
      x: Math.random() * 400 - 200,
      y: Math.random() * 300 - 150
    };

    nodeSystem.addNode(node);
    setNodes(nodeSystem.getNodes());
  }, [nodeSystem]);

  const deleteNode = useCallback((nodeId: string) => {
    nodeSystem.removeNode(nodeId);
    setNodes(nodeSystem.getNodes());
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  }, [nodeSystem, selectedNode]);

  const connectNodes = useCallback((fromNodeId: string, outputName: string, toNodeId: string, inputName: string) => {
    const success = nodeSystem.connect(fromNodeId, outputName, toNodeId, inputName);
    if (success) {
      setNodes(nodeSystem.getNodes());
    }
    return success;
  }, [nodeSystem]);

  const updateParameter = useCallback((nodeId: string, paramName: string, value: any) => {
    const node = nodeSystem.getNode(nodeId);
    if (node) {
      node.setParameterValue(paramName, value);
      nodeSystem.cookAll();
      setNodes(nodeSystem.getNodes());
      
      // Update main geometry if this is a geometry-producing node
      const geometryOutput = node.outputs.find(output => output.type === 'geometry');
      if (geometryOutput && geometryOutput.value) {
        onGeometryUpdate(geometryOutput.value);
      }
    }
  }, [nodeSystem, onGeometryUpdate]);

  return (
    <>
      {/* Toggle Button */}
      <Button
        onClick={() => setIsNodeGraphVisible(!isNodeGraphVisible)}
        className="fixed bottom-4 left-4 bg-purple-600 hover:bg-purple-700 z-40"
        style={{ display: isNodeGraphVisible ? 'none' : 'block' }}
      >
        Open Node Graph
      </Button>

      <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm" style={{ display: isNodeGraphVisible ? 'block' : 'none' }}>
      <div className="h-full flex">
        {/* Node Creation Panel */}
        <Card className="w-80 m-4 bg-gray-900/95 border-gray-700 text-white overflow-y-auto">
          <CardHeader>
            <CardTitle className="text-lg font-light tracking-wide">Node System</CardTitle>
            <Button 
              onClick={() => setIsNodeGraphVisible(false)}
              variant="outline"
              className="bg-gray-800 border-gray-600 hover:bg-gray-700"
            >
              Back to Canvas
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="geometry" className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-800">
                <TabsTrigger value="geometry" className="text-white">Geometry</TabsTrigger>
                <TabsTrigger value="quantum" className="text-white">Quantum</TabsTrigger>
                <TabsTrigger value="data" className="text-white">Data</TabsTrigger>
              </TabsList>
              
              <TabsContent value="geometry" className="space-y-2">
                <Button 
                  onClick={() => createNode('geometry_input')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Geometry Input
                </Button>
                <Button 
                  onClick={() => createNode('fractal_geometry')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Fractal Geometry
                </Button>
                <Button 
                  onClick={() => createNode('transform')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Transform
                </Button>
                <Button 
                  onClick={() => createNode('merge')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Merge Geometry
                </Button>
              </TabsContent>
              
              <TabsContent value="quantum" className="space-y-2">
                <Button 
                  onClick={() => createNode('quantum_collapse')}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Quantum Collapse
                </Button>
                <Button 
                  onClick={() => createNode('quantum_interference')}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Quantum Interference
                </Button>
                <Button 
                  onClick={() => createNode('quantum_entanglement')}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Quantum Entanglement
                </Button>
                <Button 
                  onClick={() => createNode('quantum_field')}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Quantum Field
                </Button>
              </TabsContent>
              
              <TabsContent value="data" className="space-y-2">
                <Button 
                  onClick={() => createNode('device_info')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Device Info
                </Button>
                <Button 
                  onClick={() => createNode('sensor_data')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Sensor Data
                </Button>
                <Button 
                  onClick={() => createNode('audio_analysis')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Audio Analysis
                </Button>
                <Button 
                  onClick={() => createNode('fractal_data')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Fractal Data
                </Button>
              </TabsContent>
            </Tabs>

            {/* Active Nodes List */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Active Nodes ({nodes.length})</h3>
              {nodes.map(node => (
                <div key={node.id} className="p-2 bg-gray-800/50 rounded border border-gray-600">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{node.name}</span>
                    <div className="flex gap-1">
                      <Button 
                        onClick={() => setSelectedNode(node)}
                        size="sm"
                        variant="outline"
                        className="bg-gray-700 border-gray-600 text-xs"
                      >
                        Edit
                      </Button>
                      <Button 
                        onClick={() => deleteNode(node.id)}
                        size="sm"
                        variant="destructive"
                        className="text-xs"
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Inputs: {node.inputs.length} | Outputs: {node.outputs.length}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Node Graph Canvas */}
        <div className="flex-1 relative">
          <NodeGraphCanvas 
            nodes={nodes}
            onNodeSelect={setSelectedNode}
            onNodeConnect={connectNodes}
          />
        </div>

        {/* Node Parameter Panel */}
        {selectedNode && (
          <Card className="w-80 m-4 bg-gray-900/95 border-gray-700 text-white overflow-y-auto">
            <CardHeader>
              <CardTitle className="text-lg font-light">{selectedNode.name}</CardTitle>
              <p className="text-sm text-gray-400">{selectedNode.type}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Parameters */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Parameters</h3>
                {selectedNode.parameters.map(param => (
                  <div key={param.id} className="space-y-2">
                    <label className="text-sm font-medium">{param.name}</label>
                    {param.type === 'float' || param.type === 'int' ? (
                      <div>
                        <Slider
                          value={[param.value]}
                          onValueChange={(value) => updateParameter(selectedNode.id, param.name, value[0])}
                          min={param.min || 0}
                          max={param.max || 1}
                          step={param.step || 0.01}
                          className="w-full"
                        />
                        <span className="text-xs text-gray-400">{param.value}</span>
                      </div>
                    ) : param.type === 'bool' ? (
                      <Button
                        onClick={() => updateParameter(selectedNode.id, param.name, !param.value)}
                        variant={param.value ? "default" : "outline"}
                        className="w-full"
                      >
                        {param.value ? 'ON' : 'OFF'}
                      </Button>
                    ) : (
                      <input
                        type="text"
                        value={param.value || ''}
                        onChange={(e) => updateParameter(selectedNode.id, param.name, e.target.value)}
                        className="w-full p-2 bg-gray-800 border border-gray-600 rounded text-white"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Inputs */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Inputs</h3>
                {selectedNode.inputs.map(input => (
                  <div key={input.id} className="p-2 bg-gray-800/50 rounded border border-gray-600">
                    <div className="text-sm font-medium">{input.name}</div>
                    <div className="text-xs text-gray-400">{input.type}</div>
                    <div className="text-xs text-gray-400">
                      {input.connected ? '🔗 Connected' : '○ Unconnected'}
                    </div>
                  </div>
                ))}
              </div>

              {/* Outputs */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Outputs</h3>
                {selectedNode.outputs.map(output => (
                  <div key={output.id} className="p-2 bg-gray-800/50 rounded border border-gray-600">
                    <div className="text-sm font-medium">{output.name}</div>
                    <div className="text-xs text-gray-400">{output.type}</div>
                    <div className="text-xs text-gray-400">
                      Connections: {output.connections.length}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      </div>
    </>
  );
};

// Node Graph Canvas Component
const NodeGraphCanvas: React.FC<{
  nodes: ProceduralNode[];
  onNodeSelect: (node: ProceduralNode) => void;
  onNodeConnect: (fromNodeId: string, outputName: string, toNodeId: string, inputName: string) => void;
}> = ({ nodes, onNodeSelect, onNodeConnect }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    nodeId: string | null;
    offset: { x: number; y: number };
  }>({ isDragging: false, nodeId: null, offset: { x: 0, y: 0 } });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw connections
    const nodeSystem = NodeSystem.getInstance();
    const connections = nodeSystem.getConnections();
    
    connections.forEach(connection => {
      const fromNode = nodes.find(n => n.outputs.includes(connection.from));
      const toNode = nodes.find(n => n.inputs.includes(connection.to));
      
      if (fromNode && toNode) {
        ctx.strokeStyle = '#8B5CF6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fromNode.position.x + 150, fromNode.position.y + 50);
        ctx.lineTo(toNode.position.x, toNode.position.y + 50);
        ctx.stroke();
      }
    });

    // Draw nodes
    nodes.forEach(node => {
      const x = node.position.x;
      const y = node.position.y;
      const width = 150;
      const height = 100;

      // Node background
      ctx.fillStyle = node.type === 'quantum' ? '#6B46C1' : '#1E40AF';
      ctx.fillRect(x, y, width, height);

      // Node border
      ctx.strokeStyle = '#9CA3AF';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, width, height);

      // Node title
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px Inter, sans-serif';
      ctx.fillText(node.name, x + 5, y + 15);

      // Node type
      ctx.fillStyle = '#D1D5DB';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(node.type, x + 5, y + 30);

      // Input/Output dots
      node.inputs.forEach((input, i) => {
        ctx.fillStyle = input.connected ? '#10B981' : '#6B7280';
        ctx.beginPath();
        ctx.arc(x - 5, y + 45 + i * 15, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      node.outputs.forEach((output, i) => {
        ctx.fillStyle = output.connections.length > 0 ? '#10B981' : '#6B7280';
        ctx.beginPath();
        ctx.arc(x + width + 5, y + 45 + i * 15, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }, [nodes, dragState]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on a node
    const clickedNode = nodes.find(node => 
      x >= node.position.x && x <= node.position.x + 150 &&
      y >= node.position.y && y <= node.position.y + 100
    );

    if (clickedNode) {
      onNodeSelect(clickedNode);
      setDragState({
        isDragging: true,
        nodeId: clickedNode.id,
        offset: {
          x: x - clickedNode.position.x,
          y: y - clickedNode.position.y
        }
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.nodeId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const node = nodes.find(n => n.id === dragState.nodeId);
    if (node) {
      node.position.x = x - dragState.offset.x;
      node.position.y = y - dragState.offset.y;
    }
  };

  const handleMouseUp = () => {
    setDragState({ isDragging: false, nodeId: null, offset: { x: 0, y: 0 } });
  };

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      className="w-full h-full cursor-pointer bg-gray-900"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    />
  );
};

export default NodeGraph;