declare module 'gif-encoder-2' {
  class GifEncoder {
    out: { getData(): Buffer };
    constructor(
      width: number,
      height: number,
      algorithm?: 'neuquant' | 'octree',
      useOptimizer?: boolean,
      totalFrames?: number,
    );
    start(): void;
    finish(): void;
    setDelay(ms: number): void;
    setRepeat(repeat: number): void;
    setQuality(quality: number): void;
    setTransparent(color: number | null): void;
    addFrame(input: CanvasRenderingContext2D | Uint8ClampedArray | Buffer): void;
  }
  export = GifEncoder;
}
