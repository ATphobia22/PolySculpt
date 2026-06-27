import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Download, Image, Box } from 'lucide-react';
import { ModelExporter } from '../lib/exporters/ModelExporter';
import { WallpaperExporter } from '../lib/exporters/WallpaperExporter';
import { useFractalStore } from '../lib/stores/useFractalStore';

const ExportPanel: React.FC = () => {
  const [exportFormat, setExportFormat] = useState<string>('obj');
  const [wallpaperResolution, setWallpaperResolution] = useState<string>('1920x1080');
  const [isExporting, setIsExporting] = useState(false);

  const fractalStore = useFractalStore();

  const handleExport3D = async () => {
    setIsExporting(true);
    try {
      await ModelExporter.exportModel(fractalStore, exportFormat as 'obj' | 'stl');
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWallpaper = async () => {
    setIsExporting(true);
    try {
      const [width, height] = wallpaperResolution.split('x').map(Number);
      await WallpaperExporter.exportWallpaper(fractalStore, width, height);
    } catch (error) {
      console.error('Wallpaper export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="w-64 bg-zinc-950/90 backdrop-blur-sm border-zinc-800 text-white shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-wide flex items-center gap-2 text-zinc-100">
          <Download size={16} />
          Export
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 3D Model Export */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Box size={13} />
            <span className="text-xs font-medium uppercase tracking-wide">3D Model</span>
          </div>

          <Select value={exportFormat} onValueChange={setExportFormat}>
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-white">
              <SelectItem value="obj" className="text-white">OBJ</SelectItem>
              <SelectItem value="stl" className="text-white">STL</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleExport3D}
            disabled={isExporting}
            size="sm"
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isExporting ? 'Exporting…' : 'Export Model'}
          </Button>
        </div>

        {/* Wallpaper Export */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Image size={13} />
            <span className="text-xs font-medium uppercase tracking-wide">Wallpaper</span>
          </div>

          <Select value={wallpaperResolution} onValueChange={setWallpaperResolution}>
            <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-white">
              <SelectItem value="1920x1080" className="text-white">1920×1080 — FHD</SelectItem>
              <SelectItem value="2560x1440" className="text-white">2560×1440 — QHD</SelectItem>
              <SelectItem value="3840x2160" className="text-white">3840×2160 — 4K</SelectItem>
              <SelectItem value="1080x1920" className="text-white">1080×1920 — Mobile</SelectItem>
              <SelectItem value="1440x2560" className="text-white">1440×2560 — Mobile QHD</SelectItem>
              <SelectItem value="1536x2048" className="text-white">1536×2048 — Tablet</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleExportWallpaper}
            disabled={isExporting}
            size="sm"
            className="w-full bg-violet-600 hover:bg-violet-700"
          >
            {isExporting ? 'Exporting…' : 'Export Wallpaper'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ExportPanel;
