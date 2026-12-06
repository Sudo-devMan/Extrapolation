import api from "./api";
import type { CreatePaperPayload } from "./types";
import axios from 'axios';


export async function fetchUploads(grade: number | string | undefined) {
    try {
        let uploads;
        if (grade) { uploads = await api.get(`/papers/grade/${grade}`) }
        else { uploads = await api.get('/papers') }
        if (uploads.status === 200) {
            return uploads
        }
    } catch (err) {
        console.error(err)
        return Promise.reject(err)
    }
}

export async function fetchUpload(id: number | string | undefined) {
    try {
        const res = await api.get(`/papers/${id}`)
        if (res.status === 200) {
            return res
        }
    } catch (err) {
        console.error(err)
        return Promise.reject(err)
    }
}


export async function uploadFilesToR2(
  files: File[],
  onProgress?: (percent: number) => void
): Promise<string[]> {
  if (files.length === 0) return [];

  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  const loadedPerFile = new Array(files.length).fill(0);

  return Promise.all(
    files.map(async (file, index) => {
      // 1. Get presigned URL from Express
      const presignRes = await api.post('/uploads/presign', {
        fileName: file.name,
        fileType: file.type,
      });
      const { uploadUrl, publicUrl } = presignRes.data;

      // 2. PUT file directly to R2
      await axios.put(uploadUrl, file, {
        headers: { 'Content-Type': file.type },
        onUploadProgress: (progressEvent) => {
          if (onProgress && totalBytes > 0) {
            loadedPerFile[index] = progressEvent.loaded;
            const totalLoaded = loadedPerFile.reduce((a, b) => a + b, 0);
            onProgress(Math.min(100, Math.round((totalLoaded * 100) / totalBytes)));
          }
        },
      });

      return publicUrl as string;
    })
  );
}


export async function upload(
  data: CreatePaperPayload,
  onProgress?: (percent: number) => void
) {
  try {
    const { title, grade, math, files } = data;
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    const loadedPerFile = new Array(files.length).fill(0);

    
    const documentUrls = await Promise.all(
      files.map(async (file, index) => {
        
        const presignRes = await api.post('/uploads/presign', {
          fileName: file.name,
          fileType: file.type,
        });
        const { uploadUrl, publicUrl } = presignRes.data;

        
        await axios.put(uploadUrl, file, {
          headers: { 'Content-Type': file.type },
          onUploadProgress: (progressEvent) => {
            if (onProgress && totalBytes > 0) {
              loadedPerFile[index] = progressEvent.loaded;
              const totalLoaded = loadedPerFile.reduce((a, b) => a + b, 0);
              onProgress(Math.min(100, Math.round((totalLoaded * 100) / totalBytes)));
            }
          },
        });

        return publicUrl as string;
      })
    );

    
    const res = await api.post('/papers', {
      title,
      grade,
      math,
      documents: documentUrls, 
    });

    if (res.status === 201) {
      return res.data;
    }
  } catch (err) {
    console.error(err);
    return Promise.reject(err);
  }
}


export async function searchPaper(query: string) {
    try {
        const res = await api.get(`/papers/search?query=${query}`)
        if (res.status === 200) {
            return res.data.uploads
        }
    } catch (err) {
        console.error(err)
        return Promise.reject(err)
    }
}

export function formatTimeAgo(dateString: string | undefined): string {
    if (!dateString) return "recent";

    const now = new Date();
    const past = new Date(dateString);
    const msPerMinute = 60 * 1000;
    const msPerHour = msPerMinute * 60;
    const msPerDay = msPerHour * 24;
    const msPerMonth = msPerDay * 30.4375; // Average days per month
    const msPerYear = msPerDay * 365.25;   // Account for leap years

    const elapsed = now.getTime() - past.getTime();

    if (elapsed < msPerMinute) {
        const seconds = Math.round(elapsed / 1000);
        return `${seconds < 1 ? 1 : seconds}s ago`;
    }

    if (elapsed < msPerHour) {
        return `${Math.round(elapsed / msPerMinute)}m ago`;
    }

    if (elapsed < msPerDay) {
        return `${Math.round(elapsed / msPerHour)}h ago`;
    }

    if (elapsed < msPerMonth) {
        return `${Math.round(elapsed / msPerDay)}d ago`;
    }

    if (elapsed < msPerYear) {
        return `${Math.round(elapsed / msPerMonth)}mon ago`;
    }

    return `${Math.round(elapsed / msPerYear)}y ago`;
}