import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useFractalStore } from '../lib/stores/useFractalStore';
import { Shuffle, RotateCcw } from 'lucide-react';

const ParameterControls: React.FC = () => {
  const {
    shape,
    setShape,
    recursionDepth,
    setRecursionDepth,
    scaleFactor,
    setScaleFactor,
    rotation,
    setRotation,
    symmetry,
    setSymmetry,
    wireframeVisible,
    setWireframeVisible,
    autoRotate,
    setAutoRotate,
    colorScheme,
    setColorScheme,
    resetParameters
  } = useFractalStore();

  return (
    <Card className="w-72 bg-zinc-950/90 backdrop-blur-sm border-zinc-800 text-white shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-wide text-zinc-100">
          Shape Parameters
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Shape Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Geometry</label>
          <Select value={shape} onValueChange={setShape}>
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-white">
              <SelectItem value="reptile" className="text-white">Square Rep-Tile</SelectItem>
              <SelectItem value="triangle" className="text-white">Triangle Rep-Tile</SelectItem>
              <SelectItem value="sphinx" className="text-white">Sphinx Rep-Tile</SelectItem>
              <SelectItem value="sierpinski" className="text-white">Sierpinski Triangle</SelectItem>
              <SelectItem value="menger" className="text-white">Menger Sponge</SelectItem>
              <SelectItem value="lotus" className="text-white">Radial Mandala</SelectItem>
              <SelectItem value="spiral" className="text-white">Golden Spiral</SelectItem>
              <SelectItem value="flower" className="text-white">Flower of Life</SelectItem>
              <SelectItem value="torus" className="text-white">Torus</SelectItem>
              <SelectItem value="crystal" className="text-white">Crystal Lattice</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Scale */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
            Scale: {scaleFactor.toFixed(2)}
          </label>
          <Slider
            value={[scaleFactor]}
            onValueChange={(value) => setScaleFactor(value[0])}
            min={0.1}
            max={3.0}
            step={0.01}
            className="w-full"
          />
        </div>

        {/* Symmetry */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
            Symmetry: {symmetry}
          </label>
          <Slider
            value={[symmetry]}
            onValueChange={(value) => setSymmetry(value[0])}
            min={2}
            max={24}
            step={1}
            className="w-full"
          />
        </div>

        {/* Recursion Depth */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
            Recursion Depth: {recursionDepth}
          </label>
          <Slider
            value={[recursionDepth]}
            onValueChange={(value) => setRecursionDepth(value[0])}
            min={1}
            max={8}
            step={1}
            className="w-full"
          />
        </div>

        {/* Color Palette */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Color Palette</label>
          <Select value={colorScheme} onValueChange={setColorScheme}>
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-white">
              <SelectItem value="monochrome" className="text-white">Monochrome</SelectItem>
              <SelectItem value="meditation" className="text-white">Blue</SelectItem>
              <SelectItem value="nature" className="text-white">Green</SelectItem>
              <SelectItem value="cosmic" className="text-white">Purple</SelectItem>
              <SelectItem value="fire" className="text-white">Orange</SelectItem>
              <SelectItem value="ocean" className="text-white">Cyan</SelectItem>
              <SelectItem value="rainbow" className="text-white">Spectrum</SelectItem>
              <SelectItem value="aurora" className="text-white">Aurora</SelectItem>
              <SelectItem value="sunset" className="text-white">Sunset</SelectItem>
              <SelectItem value="galaxy" className="text-white">Deep Space</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Toggles */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-300">Wireframe</label>
            <Switch checked={wireframeVisible} onCheckedChange={setWireframeVisible} />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-300">Auto-Rotate</label>
            <Switch checked={autoRotate} onCheckedChange={setAutoRotate} />
          </div>
        </div>

        {/* Randomize */}
        <Button
          onClick={() => {
            const shapes = ['reptile', 'triangle', 'sphinx', 'sierpinski', 'menger', 'lotus', 'spiral', 'flower', 'torus', 'crystal'];
            const colors = ['monochrome', 'meditation', 'nature', 'cosmic', 'fire', 'ocean', 'rainbow', 'aurora', 'sunset', 'galaxy'];
            setShape(shapes[Math.floor(Math.random() * shapes.length)] as any);
            setColorScheme(colors[Math.floor(Math.random() * colors.length)]);
            setRecursionDepth(Math.floor(Math.random() * 6) + 2);
            setScaleFactor(Math.random() * 2 + 0.5);
            setSymmetry(Math.floor(Math.random() * 20) + 3);
          }}
          className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2"
        >
          <Shuffle size={16} />
          Randomize
        </Button>

        {/* Reset */}
        <Button
          onClick={resetParameters}
          variant="outline"
          className="w-full bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-200 gap-2"
        >
          <RotateCcw size={16} />
          Reset Defaults
        </Button>
      </CardContent>
    </Card>
  );
};

export default ParameterControls;
