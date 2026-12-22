export const IMAGE_PROCESSOR = Symbol('IMAGE_PROCESSOR');
export interface ImageFile {
  buffer: Buffer;
  mimetype: string;
}
export interface ImageProcessor {
  process(file?: ImageFile): Promise<ImageFile>;
}
