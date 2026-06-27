uniform float time;
uniform vec3 color;
uniform float opacity;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
    // Calculate lighting
    vec3 light = vec3(0.5, 0.2, 1.0);
    light = normalize(light);
    
    float dProd = dot(vNormal, light);
    
    // Add subtle iridescence for meditation effect
    float iridescence = sin(vPosition.x * 10.0 + time) * sin(vPosition.y * 10.0 + time) * 0.1 + 0.9;
    
    // Create depth-based coloring
    float depth = (vPosition.z + 2.0) / 4.0;
    vec3 finalColor = color * iridescence * (0.5 + 0.5 * dProd) * (0.7 + 0.3 * depth);
    
    gl_FragColor = vec4(finalColor, opacity);
}
