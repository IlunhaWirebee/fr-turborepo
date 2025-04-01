import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { fromContainerMetadata, fromEnv } from '@aws-sdk/credential-providers';

export async function uploadImageToS3(imageFileName: string, imageBase64: Buffer) {
  const s3 = await connectToS3();

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.NEXT_PRIVATE_BUCKET_NAME,
      Key: imageFileName,
      Body: imageBase64,
      ContentType: 'image/png',
    }),
  );
}
export async function getImageFromS3(imageFileName: string): Promise<string | boolean | undefined> {
  const s3 = await connectToS3();
  try {
    const { Body } = await s3.send(
      new GetObjectCommand({
        Bucket: process.env.NEXT_PRIVATE_BUCKET_NAME,
        Key: imageFileName,
      }),
    );
    return Body && Body.transformToString();
  } catch (error: any) {
    if (error.Code === 'NoSuchKey') {
      return false;
    }
    return false;
  }
}
export async function deleteImageFromS3(imageFileName: string) {
  const s3 = await connectToS3();
  const response = await s3.send(
    new DeleteObjectCommand({
      Bucket: process.env.NEXT_PRIVATE_BUCKET_NAME,
      Key: imageFileName,
    }),
  );

  if (response['$metadata'].httpStatusCode !== 204) {
    throw new Error('Error deleting image from S3');
  }
}

async function connectToS3() {
  const s3 = new S3Client({
    region: process.env.NEXT_PRIVATE_AWS_REGION,
    credentials: isRunningOnECS() ? fromContainerMetadata({}) : fromEnv(),
  });

  return s3;
}

function isRunningOnECS(): boolean {
  // Check for the presence of ECS-specific environment variables
  const hasECSMetadataURI = process.env.ECS_CONTAINER_METADATA_URI !== undefined;
  const hasECSMetadataURIV4 = process.env.ECS_CONTAINER_METADATA_URI_V4 !== undefined;

  return hasECSMetadataURI || hasECSMetadataURIV4;
}
