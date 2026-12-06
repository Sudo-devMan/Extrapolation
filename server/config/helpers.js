
import { unlink } from "fs/promises";
import path from "path";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "./s3.js";
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';


const isProduction = process.env.NODE_ENV === "production";

// export const getFileUrl = (file) => {
//   if (isProduction) {
//     return file.location;
//   }

//   return `${process.env.APP_URL}/${file.filename}`;
// };

export const getFileUrl = (file) => {
  if (isProduction) {
    return `${process.env.R2_PUBLIC_URL}/${file.key}`;
  }

  return `${process.env.APP_URL}/${file.filename}`;
};

export const deleteFile = async (url) => {
  try {
    if (isProduction) {
      const key = url.split("/").pop();

      await s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: key,
        })
      );

      return true;
    }

    const filename = path.basename(url);

    await unlink(path.resolve("./uploads", filename));

    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const getUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType } = req.body;

    if (!fileName || !fileType) {
      return res.status(400).json({ success: false, message: 'fileName and fileType are required' });
    }

    const uName = `${String(Date.now()).slice(-3)}-${fileName.replace(/\s+/g, '_')}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: uName,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${uName}`;

    return res.status(200).json({
      success: true,
      uploadUrl,
      publicUrl,
      key: uName,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to generate upload URL' });
  }
};
