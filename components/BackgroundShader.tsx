'use client';

import { useEffect, useRef } from 'react';

export default function BackgroundShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function syncSize() {
      if (!canvas) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(canvas);
    }
    syncSize();

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return;
    const glContext = gl as WebGLRenderingContext;

    const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;
    const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
    dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  vec3 g = a0 * vec3(x0.x,x12.xz) + h * vec3(x0.y,x12.yw);
  return 130.0 * dot(m, g);
}

void main() {
    vec2 uv = v_texCoord;
    
    vec3 color1 = vec3(0.06, 0.08, 0.1); 
    vec3 purple = vec3(0.56, 0.32, 0.92);
    
    float n = snoise(uv * 3.0 + u_time * 0.1 + u_mouse.x / u_resolution.x * 0.5);
    float n2 = snoise(uv * 2.0 - u_time * 0.05);
    
    float mask = smoothstep(0.2, 0.8, n * 0.5 + 0.5);
    float mask2 = smoothstep(0.1, 0.9, n2 * 0.5 + 0.5);
    
    vec3 finalColor = mix(color1, purple * 0.2, mask);
    finalColor = mix(finalColor, purple * 0.1, mask2);
    
    float dist = distance(uv, u_mouse / u_resolution);
    float glow = smoothstep(0.3, 0.0, dist) * 0.05;
    finalColor += purple * glow;
    
    gl_FragColor = vec4(finalColor, 1.0);
}`;
    function cs(type: number, src: string) {
      const s = glContext.createShader(type);
      if (!s) return null;
      glContext.shaderSource(s, src);
      glContext.compileShader(s);
      return s;
    }
    const prog = glContext.createProgram();
    if (!prog) return;
    
    const vsShader = cs(glContext.VERTEX_SHADER, vs);
    const fsShader = cs(glContext.FRAGMENT_SHADER, fs);
    if (!vsShader || !fsShader) return;

    glContext.attachShader(prog, vsShader);
    glContext.attachShader(prog, fsShader);
    glContext.linkProgram(prog);
    glContext.useProgram(prog);
    const buf = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, buf);
    glContext.bufferData(glContext.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), glContext.STATIC_DRAW);
    const pos = glContext.getAttribLocation(prog, 'a_position');
    glContext.enableVertexAttribArray(pos);
    glContext.vertexAttribPointer(pos, 2, glContext.FLOAT, false, 0, 0);
    const uTime = glContext.getUniformLocation(prog, 'u_time');
    const uRes = glContext.getUniformLocation(prog, 'u_resolution');
    const uMouse = glContext.getUniformLocation(prog, 'u_mouse');

    const mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    
    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = 1.0 - (event.clientY - rect.top) / rect.height;
        mouse.x = nx * canvas.width;
        mouse.y = ny * canvas.height;
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    let animationFrameId: number;

    function render(t: number) {
      if (!canvas) return;
      if (typeof ResizeObserver === 'undefined') syncSize();
      glContext.viewport(0, 0, canvas.width, canvas.height);
      if (uTime) glContext.uniform1f(uTime, t * 0.001);
      if (uRes) glContext.uniform2f(uRes, canvas.width, canvas.height);
      if (uMouse) glContext.uniform2f(uMouse, mouse.x, mouse.y);
      glContext.drawArrays(glContext.TRIANGLE_STRIP, 0, 4);
      animationFrameId = requestAnimationFrame(render);
    }
    render(0);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[-1] opacity-40">
      <div className="w-full h-full block">
        <canvas ref={canvasRef} className="block w-full h-full"></canvas>
      </div>
    </div>
  );
}
