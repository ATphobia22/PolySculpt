import * as THREE from 'three';

export interface NodeInput {
  id: string;
  name: string;
  type: 'geometry' | 'number' | 'vector3' | 'color' | 'quantum' | 'data';
  value: any;
  connected: boolean;
  connection?: NodeOutput;
}

export interface NodeOutput {
  id: string;
  name: string;
  type: 'geometry' | 'number' | 'vector3' | 'color' | 'quantum' | 'data';
  value: any;
  connections: NodeInput[];
}

export interface NodeParameter {
  id: string;
  name: string;
  type: 'float' | 'int' | 'bool' | 'string' | 'vector3' | 'color';
  value: any;
  min?: number;
  max?: number;
  step?: number;
}

export abstract class ProceduralNode {
  public id: string;
  public name: string;
  public type: string;
  public position: { x: number; y: number };
  public inputs: NodeInput[] = [];
  public outputs: NodeOutput[] = [];
  public parameters: NodeParameter[] = [];
  public dirty: boolean = true;

  constructor(id: string, name: string, type: string) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.position = { x: 0, y: 0 };
  }

  abstract process(): void;
  
  protected addInput(name: string, type: NodeInput['type'], defaultValue: any = null): void {
    this.inputs.push({
      id: `${this.id}_input_${this.inputs.length}`,
      name,
      type,
      value: defaultValue,
      connected: false
    });
  }

  protected addOutput(name: string, type: NodeOutput['type']): void {
    this.outputs.push({
      id: `${this.id}_output_${this.outputs.length}`,
      name,
      type,
      value: null,
      connections: []
    });
  }

  protected addParameter(name: string, type: NodeParameter['type'], defaultValue: any, min?: number, max?: number, step?: number): void {
    this.parameters.push({
      id: `${this.id}_param_${this.parameters.length}`,
      name,
      type,
      value: defaultValue,
      min,
      max,
      step
    });
  }

  public getInput(name: string): NodeInput | undefined {
    return this.inputs.find(input => input.name === name);
  }

  public getOutput(name: string): NodeOutput | undefined {
    return this.outputs.find(output => output.name === name);
  }

  public getParameter(name: string): NodeParameter | undefined {
    return this.parameters.find(param => param.name === name);
  }

  public setParameterValue(name: string, value: any): void {
    const param = this.getParameter(name);
    if (param) {
      param.value = value;
      this.markDirty();
    }
  }

  public markDirty(): void {
    this.dirty = true;
    // Propagate dirty flag to connected nodes
    this.outputs.forEach(output => {
      output.connections.forEach(input => {
        const connectedNode = NodeSystem.getInstance().getNodeByInputId(input.id);
        if (connectedNode) {
          connectedNode.markDirty();
        }
      });
    });
  }

  public cook(): void {
    if (!this.dirty) return;
    
    // Process input connections
    this.inputs.forEach(input => {
      if (input.connected && input.connection) {
        input.value = input.connection.value;
      }
    });

    // Execute node logic
    this.process();
    this.dirty = false;
  }
}

export class NodeSystem {
  private static instance: NodeSystem;
  private nodes: Map<string, ProceduralNode> = new Map();
  private connections: { from: NodeOutput; to: NodeInput }[] = [];

  public static getInstance(): NodeSystem {
    if (!NodeSystem.instance) {
      NodeSystem.instance = new NodeSystem();
    }
    return NodeSystem.instance;
  }

  public addNode(node: ProceduralNode): void {
    this.nodes.set(node.id, node);
  }

  public removeNode(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (node) {
      // Remove all connections
      this.disconnectNode(node);
      this.nodes.delete(nodeId);
    }
  }

  public getNode(nodeId: string): ProceduralNode | undefined {
    return this.nodes.get(nodeId);
  }

  public getNodeByInputId(inputId: string): ProceduralNode | undefined {
    for (const [, node] of Array.from(this.nodes.entries())) {
      if (node.inputs.some((input: NodeInput) => input.id === inputId)) {
        return node;
      }
    }
    return undefined;
  }

  public connect(fromNodeId: string, outputName: string, toNodeId: string, inputName: string): boolean {
    const fromNode = this.nodes.get(fromNodeId);
    const toNode = this.nodes.get(toNodeId);
    
    if (!fromNode || !toNode) return false;

    const output = fromNode.getOutput(outputName);
    const input = toNode.getInput(inputName);

    if (!output || !input) return false;
    if (output.type !== input.type) return false;

    // Disconnect existing connection
    if (input.connected && input.connection) {
      this.disconnect(input.connection, input);
    }

    // Create new connection
    output.connections.push(input);
    input.connection = output;
    input.connected = true;

    this.connections.push({ from: output, to: input });
    toNode.markDirty();

    return true;
  }

  public disconnect(output: NodeOutput, input: NodeInput): void {
    const connectionIndex = this.connections.findIndex(
      conn => conn.from === output && conn.to === input
    );
    
    if (connectionIndex !== -1) {
      this.connections.splice(connectionIndex, 1);
    }

    const outputConnectionIndex = output.connections.indexOf(input);
    if (outputConnectionIndex !== -1) {
      output.connections.splice(outputConnectionIndex, 1);
    }

    input.connected = false;
    input.connection = undefined;
  }

  public disconnectNode(node: ProceduralNode): void {
    // Disconnect all inputs
    node.inputs.forEach(input => {
      if (input.connected && input.connection) {
        this.disconnect(input.connection, input);
      }
    });

    // Disconnect all outputs
    node.outputs.forEach(output => {
      [...output.connections].forEach(input => {
        this.disconnect(output, input);
      });
    });
  }

  public cookAll(): void {
    const sortedNodes = this.topologicalSort();
    sortedNodes.forEach(node => node.cook());
  }

  private topologicalSort(): ProceduralNode[] {
    const visited = new Set<string>();
    const result: ProceduralNode[] = [];

    const visit = (node: ProceduralNode) => {
      if (visited.has(node.id)) return;
      visited.add(node.id);

      // Visit dependencies first
      node.inputs.forEach(input => {
        if (input.connected && input.connection) {
          const dependencyNode = this.getNodeByOutputId(input.connection.id);
          if (dependencyNode) {
            visit(dependencyNode);
          }
        }
      });

      result.push(node);
    };

    this.nodes.forEach(node => visit(node));
    return result;
  }

  private getNodeByOutputId(outputId: string): ProceduralNode | undefined {
    for (const [, node] of Array.from(this.nodes.entries())) {
      if (node.outputs.some((output: NodeOutput) => output.id === outputId)) {
        return node;
      }
    }
    return undefined;
  }

  public getNodes(): ProceduralNode[] {
    return Array.from(this.nodes.values());
  }

  public getConnections(): { from: NodeOutput; to: NodeInput }[] {
    return this.connections;
  }

  public clear(): void {
    this.nodes.clear();
    this.connections.length = 0;
  }
}