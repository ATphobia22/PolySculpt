# Fractal 3D Visualization Application

## Overview

This is an advanced full-stack web application that generates and visualizes complex 3D fractals, tessellations, and quantum-inspired procedural art in real-time. The application features a sophisticated Houdini-style procedural node system for creating complex geometries through quantum algorithms, device data processing, and traditional fractal generation. Users can create and manipulate various types of self-similar patterns including rep-tiles, Sierpinski triangles, and Menger sponges through both traditional parameter controls and an advanced node-based workflow.

The application focuses on mathematical art generation, quantum-inspired procedural systems, and real-time data visualization, combining fractal geometry with modern 3D rendering and advanced node-based processing to create visually stunning and mathematically precise patterns that can be explored interactively or exported for external use in CAD, AR/VR, and other applications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern React features
- **3D Rendering**: Three.js via React Three Fiber for performant WebGL-based 3D graphics
- **UI Framework**: Radix UI components with Tailwind CSS for consistent, accessible design
- **State Management**: Zustand with subscriptions for reactive fractal parameter management
- **Build Tool**: Vite for fast development and optimized production builds

The frontend uses a component-based architecture where the main `FractalCanvas` component handles 3D rendering, `ParameterControls` manages user inputs, and `ExportPanel` handles file exports. The separation allows for modular development and easy maintenance of complex 3D interactions.

### Backend Architecture
- **Server**: Express.js with TypeScript running in ESM mode
- **Development Setup**: Custom Vite integration for seamless full-stack development
- **Storage Interface**: Abstracted storage layer with in-memory implementation (ready for database integration)
- **API Structure**: RESTful API design with `/api` prefix for clear separation

The backend follows a modular pattern with separate route handlers, storage interfaces, and middleware. The storage abstraction allows easy switching between different database implementations without changing business logic.

### Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Migration System**: Drizzle Kit for database schema management and migrations
- **Current Implementation**: In-memory storage for development with database-ready interfaces
- **Schema**: User management system with username/password authentication ready

The data layer is designed to be database-agnostic through Drizzle's abstraction, making it easy to switch between different SQL databases while maintaining type safety.

### 3D Graphics and Mathematical Libraries
- **Geometry Generation**: Custom fractal generators for rep-tiles, Sierpinski triangles, and Menger sponges
- **Tessellation Engine**: Advanced tessellation utilities for creating internal patterns and symmetries
- **Export System**: 3D model exporters supporting OBJ and STL formats
- **Shader Support**: GLSL shader integration for advanced visual effects and materials

The mathematical core generates geometries procedurally using recursive algorithms, allowing for real-time parameter changes while maintaining performance through efficient buffer geometry management.

### Advanced Procedural Node System
- **Houdini-style Interface**: Professional node-based procedural generation system with visual node graph
- **Quantum Nodes**: Quantum collapse, interference, entanglement, and field generation nodes for unique effects
- **Data Processing Nodes**: Device information, sensor data, audio analysis, and fractal analysis processors
- **Geometry Nodes**: Input, fractal generation, transformation, and merging capabilities
- **Real-time Cooking**: Automatic dependency-based node evaluation and geometry updating

### Real-time Interaction System
- **Dual Interface**: Traditional parameter controls and advanced node-based workflow
- **3D Navigation**: Orbit controls for intuitive 3D scene exploration
- **Auto-rotation**: Optional automatic rotation for presentation modes
- **Wireframe Toggle**: Real-time switching between solid and wireframe rendering modes
- **Node Graph**: Interactive visual node editor with drag-and-drop functionality

## External Dependencies

### Database and Storage
- **Neon Database**: PostgreSQL-compatible serverless database via `@neondatabase/serverless`
- **Connection Pooling**: Built-in connection management for serverless environments

### 3D Graphics and WebGL
- **React Three Fiber**: Declarative React renderer for Three.js
- **React Three Drei**: Helper components and utilities for common 3D patterns
- **React Three Post-processing**: Advanced visual effects and rendering pipelines
- **GLSL Shader Support**: Custom shader loading and compilation via `vite-plugin-glsl`

### UI and Design System
- **Radix UI**: Complete suite of accessible, unstyled UI components
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Modern icon library for consistent visual design
- **Inter Font**: Professional typography via `@fontsource/inter`

### Development and Build Tools
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production builds
- **TSX**: TypeScript execution for development server
- **PostCSS**: CSS processing pipeline with Tailwind integration

### Export and File Handling
- **3D Model Export**: Custom OBJ and STL file generation from Three.js geometries
- **Canvas Rendering**: High-resolution image export for wallpaper generation
- **File Download**: Browser-based file saving for exported models and images

The application is designed to run entirely in the browser with optional backend features, making it suitable for both standalone use and full-stack deployment with user management and persistence.