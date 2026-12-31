import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'node:stream';

const Bucket = 'products';

@Injectable()
export class StorageService {
  private readonly s3: S3Client;

  constructor(config: ConfigService) {
    this.s3 = new S3Client({
      endpoint: config.get<string>('S3_ENDPOINT'),
      region: 'us-east-1',
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.get<string>('S3_ACCESS_KEY') ?? '',
        secretAccessKey: config.get<string>('S3_SECRET_KEY') ?? '',
      },
    });
  }

  async put(Key: string, Body: Buffer, ContentType: string) {
    await this.s3
      .send(new HeadBucketCommand({ Bucket }))
      .catch(() => this.s3.send(new CreateBucketCommand({ Bucket })));
    await this.s3.send(
      new PutObjectCommand({ Bucket, Key, Body, ContentType }),
    );
  }

  async get(Key: string) {
    const object = await this.s3.send(new GetObjectCommand({ Bucket, Key }));
    return object.Body as Readable;
  }

  async remove(Key: string) {
    await this.s3.send(new DeleteObjectCommand({ Bucket, Key }));
  }
}
