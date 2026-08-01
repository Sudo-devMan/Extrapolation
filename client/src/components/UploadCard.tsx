import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import type { Upload } from "../config/types"
import { faCalculator, faClock, faDownload, faSchool } from "@fortawesome/free-solid-svg-icons"
import { formatTimeAgo } from "../config/functions"
import { faSquareArrowUpRight } from "@fortawesome/free-solid-svg-icons/faSquareArrowUpRight"
import { Link } from "react-router-dom"
import { saveAs } from 'file-saver';
import { useState } from "react"
import { Loader2 } from "lucide-react"

function UploadCard({ upload, bg }: { upload: Upload, bg: string }) {
    const { documents } = upload;

    const [showPermissionWarning, setShowPermissionWarning] = useState(false);
    const [isDownloadingAll, setIsDownloadingAll] = useState(false);

    const getFileInfo = (url: string) => {
        const decodedUrl = decodeURIComponent(url);
        const fileName = decodedUrl.substring(decodedUrl.lastIndexOf('/') + 1).split('?')[0];
        const extension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
        return { fileName, extension };
    };

    // Determine the preview type based on the first document found
    const firstDoc = documents && documents.length > 0 ? documents[0] : null;
    const firstDocInfo = firstDoc ? getFileInfo(firstDoc.url) : null;

    const videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'm4v'];
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];

    const isVideo = firstDocInfo && videoExtensions.includes(firstDocInfo.extension);
    const isImage = firstDocInfo && imageExtensions.includes(firstDocInfo.extension);

    const downloadFile = async (url: string, fileName: string) => {
        try {
            const response = await fetch(url, { method: 'GET' });
            if (!response.ok) throw new Error('Network response was not ok');
            const blob = await response.blob();
            saveAs(blob, fileName);
        } catch (error) {
            console.error('Error downloading file:', error);
        }
    };

    const downloadAllFiles = async () => {
        if (!documents || documents.length === 0) return;

        if (documents.length > 1) {
            setShowPermissionWarning(true);
        }

        setIsDownloadingAll(true);

        const downloadPromises = documents.map((doc, index) => {
            const { fileName } = getFileInfo(doc.url);
            const fallbackName = fileName || `document-${index + 1}`;

            return new Promise<void>((resolve) => {
                setTimeout(async () => {
                    await downloadFile(doc.url, fallbackName);
                    resolve();
                }, index * 200);
            });
        });

        await Promise.all(downloadPromises);
        setIsDownloadingAll(false);
        setShowPermissionWarning(false);
    };

    return (
        <div className="border-2 bg-gray-300 border-blue-900 mb-3">
            {/* Header Container acting as preview viewport */}
            <div 
                className="h-38 p-2 relative overflow-hidden bg-cover bg-no-repeat" 
                style={{ 
                    // Fallback to bg image if there's no media preview or if it's unsupported (pdf, docx, audio, etc.)
                    backgroundImage: (!isVideo && !isImage) ? `url(/${bg})` : undefined 
                }}
            >
                {/* Render Video Preview */}
                {isVideo && firstDoc && (
                    <video 
                        src={firstDoc.url} 
                        autoPlay 
                        muted 
                        loop 
                        playsInline 
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    />
                )}

                {/* Render Image Preview */}
                {isImage && firstDoc && (
                    <img 
                        src={firstDoc.url} 
                        alt={firstDocInfo?.fileName || "Upload preview"} 
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                )}

                {/* Overlay content elements */}
                <div className="relative z-10">
                    <span className="text-sm text-white p-1 bg-blue-500 mb-1 inline-block"><FontAwesomeIcon icon={faClock} /> {formatTimeAgo(upload.createdAt)}</span> <br /> <br />
                    <span className="text-sm text-white p-1 bg-yellow-500 mb-1 inline-block"><FontAwesomeIcon icon={faCalculator} /> Maths {upload.math}</span> <br /> <br />
                    <span className="text-sm text-white p-1 bg-slate-500 mb-1 inline-block"><FontAwesomeIcon icon={faSchool} /> {upload.grade}</span> <br /> <br />
                </div>
            </div>

            <h3 className="archivo mt-1 ml-1 text-[1em]">{upload.title}</h3>
            
            <div className="flex items-center justify-between p-2">
                <Link to={`/profile/${upload.user?.id}`}>
                    <div className="flex items-center">
                        <img className="rounded-full w-10 h-10 object-cover" src={upload.user?.profilePicture} alt="Profile pic" />
                        <p className="font-bold text-sm mx-1">{upload.user?.username}</p>
                    </div>
                </Link>
                <div>
                    <Link to={`/upload/detail/${upload.id}`}>
                        <button className="bg-blue-600 text-white p-1 px-2 mr-1">
                            <FontAwesomeIcon icon={faSquareArrowUpRight} />
                        </button>
                    </Link>
                    {
                        isDownloadingAll ?
                        <button disabled className="bg-green-600 text-white p-1 px-2">
                            <Loader2 size={18} className="animate-spin" />
                        </button>
                        :
                        <button onClick={() => downloadAllFiles()} className="bg-green-600 text-white p-1 px-2">
                            <FontAwesomeIcon icon={faDownload} /> ({upload.documents.length})
                        </button>
                    }
                </div>
            </div>

            {showPermissionWarning && (
                <div className="p-1 bg-blue-100 text-blue-700 border-1 border-blue-600 m-2">
                    <span className="font-bold">Utlwa sefela: </span> If all files are not downloaded just download them one by one o tlogele fashion
                </div>
            )}
        </div>
    )
}

export default UploadCard