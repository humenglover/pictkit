import { useEffect, useRef } from 'react';

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Handle High-DPI screens
    const dpr = window.devicePixelRatio || 1;

    const setCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };
    setCanvasSize();

    // 预渲染多种颜色的光晕粒子到 OffscreenCanvas，极大提升性能
    const createGlowCanvas = (r: number, g: number, b: number) => {
      const canvas = document.createElement('canvas');
      const size = 32;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.8)`); // 核心色
        grad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.3)`); // 柔和过渡
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`); // 边缘透明
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      return canvas;
    };

    // 调色板：80% 主蓝，10% 天蓝，10% 紫色（保持克制的主题色中加入一丝灵动）
    const palettes = [
      { canvas: createGlowCanvas(37, 99, 235), color: '#2563EB', weight: 80 }, // Primary Blue
      { canvas: createGlowCanvas(56, 189, 248), color: '#38BDF8', weight: 10 }, // Sky Blue
      { canvas: createGlowCanvas(139, 92, 246), color: '#8B5CF6', weight: 10 }, // Soft Purple
    ];

    // 高密度粒子配置
    const particleCount = width < 768 ? 400 : 1500;

    class Particle {
      x: number;
      y: number;
      z: number; // 深度 0-100
      vx: number;
      vy: number;
      baseSize: number;
      colorIdx: number; // 颜色索引

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.z = Math.random() * 100; // 0最远，100最近
        this.vx = 0;
        this.vy = 0;
        this.baseSize = Math.random() * 1.5 + 0.5; // 基础大小
        
        // 按照权重随机分配颜色
        const rand = Math.random() * 100;
        if (rand < palettes[0].weight) {
          this.colorIdx = 0;
        } else if (rand < palettes[0].weight + palettes[1].weight) {
          this.colorIdx = 1;
        } else {
          this.colorIdx = 2;
        }
      }

      update(time: number, mouseX: number, mouseY: number, mouseVx: number, mouseVy: number, mouseSpeed: number) {
        // 1. Fluid Space Flow (基于三角函数叠加的伪 Perlin Noise)
        // 使用 Z 轴改变波动频率，产生景深错觉
        const zFactor = (100 - this.z) * 0.01;
        const noiseAngle = (
          Math.sin(this.x * 0.001 + time * 0.2) +
          Math.cos(this.y * 0.002 - time * 0.15) +
          Math.sin((this.x + this.y) * 0.001 + time * 0.1)
        ) * Math.PI * 2;

        // 远处的粒子受流场影响小，近处的受影响大
        const flowForce = 0.015 + (1 - zFactor) * 0.02;
        this.vx += Math.cos(noiseAngle) * flowForce;
        this.vy += Math.sin(noiseAngle) * flowForce;

        // 2. 鼠标引力场 (Gravity Well) & 尾流 (Wake)
        if (mouseX !== -1000 && mouseY !== -1000) {
          const dx = mouseX - this.x;
          const dy = mouseY - this.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < 90000) { // 半径 300px
            const dist = Math.sqrt(distSq);
            // 距离越近，引力越强
            const gravity = 200 / (distSq + 1000);

            // 牵引力
            this.vx += (dx / dist) * gravity;
            this.vy += (dy / dist) * gravity;

            // 磁力轨道 (Orbit Spring Force)
            // 使粒子绕着鼠标旋转而不是直接撞击中心
            const tangentX = -dy / dist;
            const tangentY = dx / dist;
            this.vx += tangentX * gravity * 1.5;
            this.vy += tangentY * gravity * 1.5;

            // 尾流效应 (Wake Effect)
            // 鼠标快速移动时，拖拽附近粒子
            if (mouseSpeed > 3) {
              const wakeForce = Math.min(mouseSpeed * 0.01, 0.5);
              this.vx += mouseVx * wakeForce * gravity;
              this.vy += mouseVy * wakeForce * gravity;
            }
          }
        }

        // 惯性阻尼，保持液态感
        this.vx *= 0.94;
        this.vy *= 0.94;

        this.x += this.vx;
        this.y += this.vy;

        // 边界无限环绕
        if (this.x < -50) this.x = width + 50;
        if (this.x > width + 50) this.x = -50;
        if (this.y < -50) this.y = height + 50;
        if (this.y > height + 50) this.y = -50;
      }
    }

    const particles: Particle[] = Array.from({ length: particleCount }, () => new Particle());

    let mouseX = -1000;
    let mouseY = -1000;
    let prevMouseX = -1000;
    let prevMouseY = -1000;
    let mouseVx = 0;
    let mouseVy = 0;
    let mouseSpeed = 0;

    const handleMouseMove = (e: MouseEvent) => {
      prevMouseX = mouseX === -1000 ? e.clientX : mouseX;
      prevMouseY = mouseY === -1000 ? e.clientY : mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;

      mouseVx = mouseX - prevMouseX;
      mouseVy = mouseY - prevMouseY;
      mouseSpeed = Math.sqrt(mouseVx * mouseVx + mouseVy * mouseVy);
    };

    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
    };

    const handleClick = (e: MouseEvent) => {
      // 空间震荡 (Gravity Explosion)
      const ex = e.clientX;
      const ey = e.clientY;
      const explosionRadius = 400;

      particles.forEach(p => {
        const dx = p.x - ex;
        const dy = p.y - ey;
        const distSq = dx * dx + dy * dy;
        if (distSq < explosionRadius * explosionRadius) {
          const dist = Math.sqrt(distSq);
          const force = (explosionRadius - dist) / explosionRadius;
          // 极速向外推开
          p.vx += (dx / dist) * force * 15;
          p.vy += (dy / dist) * force * 15;
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    const render = (timestamp: number) => {
      animationFrameId = requestAnimationFrame(render);

      // 性能优化：页面不可见时暂停渲染
      if (document.hidden) return;

      // 清除画布
      ctx.clearRect(0, 0, width, height);

      // 衰减鼠标速度
      mouseSpeed *= 0.9;
      mouseVx *= 0.9;
      mouseVy *= 0.9;

      const time = timestamp * 0.001;

      particles.forEach(p => {
        p.update(time, mouseX, mouseY, mouseVx, mouseVy, mouseSpeed);

        const speedSq = p.vx * p.vx + p.vy * p.vy;

        // Z 轴景深计算
        const depthFactor = p.z / 100; // 0最远，1最近
        const renderOpacity = 0.1 + depthFactor * 0.6;
        const renderSize = p.baseSize * (0.5 + depthFactor * 1.5);

        ctx.globalAlpha = renderOpacity;

        // 如果粒子正在高速移动（如被鼠标排斥或发生空间震荡），渲染为尾迹短线
        if (speedSq > 2.0) {
          ctx.beginPath();
          // 根据速度拉伸尾迹，最高限制以防过长
          const trailLength = Math.min(Math.sqrt(speedSq) * 1.5, 15);
          const nx = p.vx / Math.sqrt(speedSq);
          const ny = p.vy / Math.sqrt(speedSq);

          ctx.moveTo(p.x - nx * trailLength, p.y - ny * trailLength);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = palettes[p.colorIdx].color;
          ctx.lineWidth = renderSize;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          // 常规状态下，渲染柔和光晕
          const drawSize = renderSize * 4; // 光晕范围比核心大
          ctx.drawImage(palettes[p.colorIdx].canvas, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
        }
      });
    };

    animationFrameId = requestAnimationFrame(render);

    window.addEventListener('resize', setCanvasSize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full z-0 pointer-events-none mix-blend-multiply"
    />
  );
}
