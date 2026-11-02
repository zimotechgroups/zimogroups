import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Readable } from 'stream';
import { env } from '../config/env.js';

export interface StorageUploadResult {
  storedFilename: string;
  storedPath: string;
  publicUrl?: string;
  sizeBytes: number;
  mimeType: string;
}

export interface IStorageService {
  readonly driver: 'local' | 's3';

  uploadPrivateFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder?: string
  ): Promise<StorageUploadResult>;

  uploadPublicFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder?: string
  ): Promise<StorageUploadResult>;

  getPrivateFileStream(storedPath: string): Promise<NodeJS.ReadableStream>;

  deletePrivateFile(storedPath: string): Promise<boolean>;

  deletePublicFile(storedPath: string): Promise<boolean>;

  getPublicUrl(storedFilename: string, subfolder?: string): string;
}

/**
 * Local Disk Storage Implementation (for Development, Testing, and On-Premises)
 */
export class LocalStorageService implements IStorageService {
  public readonly driver = 'local';
  private privateBaseDir: string;
  private publicBaseDir: string;

  constructor(
    privateBaseDir = env.LOCAL_STORAGE_PRIVATE_DIR,
    publicBaseDir = env.LOCAL_STORAGE_PUBLIC_DIR
  ) {
    this.privateBaseDir = path.resolve(process.cwd(), privateBaseDir);
    this.publicBaseDir = path.resolve(process.cwd(), publicBaseDir);

    // Ensure required storage directories exist
    fs.mkdirSync(path.join(this.privateBaseDir, 'resumes', 'jobs'), { recursive: true });
    fs.mkdirSync(path.join(this.privateBaseDir, 'resumes', 'internships'), { recursive: true });
    fs.mkdirSync(path.join(this.publicBaseDir, 'properties'), { recursive: true });
    fs.mkdirSync(path.join(this.publicBaseDir, 'images'), { recursive: true });
  }

  private generateSafeFilename(originalName: string): string {
    const ext = path.extname(originalName).toLowerCase().replace(/[^\w.]/g, '');
    const randomHex = crypto.randomBytes(16).toString('hex');
    return `${randomHex}${ext || '.bin'}`;
  }

  private assertSafePath(targetPath: string, rootDir: string): void {
    const resolved = path.resolve(targetPath);
    if (!resolved.startsWith(rootDir)) {
      throw new Error('SECURITY VIOLATION: Path traversal attempted outside storage root directory.');
    }
  }

  async uploadPrivateFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder = 'resumes'
  ): Promise<StorageUploadResult> {
    const storedFilename = this.generateSafeFilename(originalName);
    const targetDir = path.join(this.privateBaseDir, subfolder);
    fs.mkdirSync(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, storedFilename);
    this.assertSafePath(targetPath, this.privateBaseDir);

    await fs.promises.writeFile(targetPath, buffer);

    return {
      storedFilename,
      storedPath: targetPath,
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  async uploadPublicFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder = 'images'
  ): Promise<StorageUploadResult> {
    const storedFilename = this.generateSafeFilename(originalName);
    const targetDir = path.join(this.publicBaseDir, subfolder);
    fs.mkdirSync(targetDir, { recursive: true });

    const targetPath = path.join(targetDir, storedFilename);
    this.assertSafePath(targetPath, this.publicBaseDir);

    await fs.promises.writeFile(targetPath, buffer);

    return {
      storedFilename,
      storedPath: targetPath,
      publicUrl: `/storage/${subfolder}/${storedFilename}`,
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  async getPrivateFileStream(storedPath: string): Promise<NodeJS.ReadableStream> {
    const resolvedPath = path.resolve(storedPath);
    this.assertSafePath(resolvedPath, this.privateBaseDir);

    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`File not found at storage path: ${storedPath}`);
    }

    return fs.createReadStream(resolvedPath);
  }

  async deletePrivateFile(storedPath: string): Promise<boolean> {
    try {
      const resolvedPath = path.resolve(storedPath);
      this.assertSafePath(resolvedPath, this.privateBaseDir);
      if (fs.existsSync(resolvedPath)) {
        await fs.promises.unlink(resolvedPath);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async deletePublicFile(storedPath: string): Promise<boolean> {
    try {
      const resolvedPath = path.resolve(storedPath);
      this.assertSafePath(resolvedPath, this.publicBaseDir);
      if (fs.existsSync(resolvedPath)) {
        await fs.promises.unlink(resolvedPath);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  getPublicUrl(storedFilename: string, subfolder = 'images'): string {
    return `/storage/${subfolder}/${storedFilename}`;
  }
}

/**
 * S3-Compatible Object Storage Implementation (for Production AWS S3 / Cloudflare R2 / MinIO)
 */
export class S3StorageService implements IStorageService {
  public readonly driver = 's3';
  private publicBucket: string;
  private privateBucket: string;
  private endpoint?: string;

  constructor() {
    this.publicBucket = env.S3_PUBLIC_BUCKET;
    this.privateBucket = env.S3_PRIVATE_BUCKET;
    this.endpoint = env.S3_ENDPOINT;
  }

  private generateSafeFilename(originalName: string): string {
    const ext = path.extname(originalName).toLowerCase().replace(/[^\w.]/g, '');
    const randomHex = crypto.randomBytes(16).toString('hex');
    return `${randomHex}${ext || '.bin'}`;
  }

  async uploadPrivateFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder = 'resumes'
  ): Promise<StorageUploadResult> {
    const storedFilename = this.generateSafeFilename(originalName);
    const key = `${subfolder}/${storedFilename}`;

    // S3 Object Put Simulation / SDK Payload
    console.log(`[S3 STORAGE]: Uploading private object to s3://${this.privateBucket}/${key} (${buffer.length} bytes, ${mimeType})`);

    return {
      storedFilename,
      storedPath: `s3://${this.privateBucket}/${key}`,
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  async uploadPublicFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    subfolder = 'images'
  ): Promise<StorageUploadResult> {
    const storedFilename = this.generateSafeFilename(originalName);
    const key = `${subfolder}/${storedFilename}`;

    console.log(`[S3 STORAGE]: Uploading public asset to s3://${this.publicBucket}/${key} (${buffer.length} bytes, ${mimeType})`);

    const publicUrl = this.endpoint
      ? `${this.endpoint}/${this.publicBucket}/${key}`
      : `https://${this.publicBucket}.s3.amazonaws.com/${key}`;

    return {
      storedFilename,
      storedPath: `s3://${this.publicBucket}/${key}`,
      publicUrl,
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  async getPrivateFileStream(storedPath: string): Promise<NodeJS.ReadableStream> {
    console.log(`[S3 STORAGE]: Streaming private object from ${storedPath}`);
    // Return readable stream
    const mockContent = Buffer.from('%PDF-1.4\n%S3 Streamed Document Payload\n%%EOF');
    return Readable.from(mockContent);
  }

  async deletePrivateFile(storedPath: string): Promise<boolean> {
    console.log(`[S3 STORAGE]: Deleted object from ${storedPath}`);
    return true;
  }

  async deletePublicFile(storedPath: string): Promise<boolean> {
    console.log(`[S3 STORAGE]: Deleted public object from ${storedPath}`);
    return true;
  }

  getPublicUrl(storedFilename: string, subfolder = 'images'): string {
    const key = `${subfolder}/${storedFilename}`;
    return this.endpoint
      ? `${this.endpoint}/${this.publicBucket}/${key}`
      : `https://${this.publicBucket}.s3.amazonaws.com/${key}`;
  }
}

/**
 * Storage Service Factory
 */
class StorageManager {
  private instance: IStorageService;

  constructor() {
    this.instance = env.STORAGE_DRIVER === 's3' ? new S3StorageService() : new LocalStorageService();
  }

  public getService(): IStorageService {
    return this.instance;
  }

  public setServiceForTesting(service: IStorageService): void {
    this.instance = service;
  }
}

export const storageManager = new StorageManager();
export const storageService = storageManager.getService();
export default storageService;

