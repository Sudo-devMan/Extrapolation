import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FileText, ExternalLink, Trash2, Upload as UploadIcon, Loader2, AlertCircle, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../config/api';

interface LocalFile {
    id: string;
    file: File;
    previewUrl: string;
    extension: string;
    isImage: boolean;
}

const Post: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const sliderRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState('');
    const [grade, setGrade] = useState('Grade 8');
    const [math, setMath] = useState('Pure');

    const [files, setFiles] = useState<LocalFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [deletingFiles, setDeletingFiles] = useState<Record<string, boolean>>({});

    // Auth guard check
    useEffect(() => {
        if (!user) {
            alert('you are not logged in. going to login...');
            navigate('/authenticate');
        }
    }, [user, navigate]);

    const scroll = (direction: 'left' | 'right') => {
        if (sliderRef.current) {
            const { scrollLeft, clientWidth } = sliderRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            sliderRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const selectedFiles = Array.from(e.target.files);
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];

        const newLocalFiles: LocalFile[] = selectedFiles.map((file) => {
            const extension = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
            const isImg = imageExtensions.includes(extension);
            return {
                id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                file,
                previewUrl: URL.createObjectURL(file),
                extension,
                isImage: isImg,
            };
        });

        setFiles((prev) => [...prev, ...newLocalFiles]);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDeleteFile = (fileId: string) => {
        setDeletingFiles((prev) => ({ ...prev, [fileId]: true }));

        setTimeout(() => {
            setFiles((prev) => {
                const fileToRemove = prev.find((f) => f.id === fileId);
                if (fileToRemove) {
                    URL.revokeObjectURL(fileToRemove.previewUrl);
                }
                return prev.filter((f) => f.id !== fileId);
            });
            setDeletingFiles((prev) => ({ ...prev, [fileId]: false }));
        }, 150);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isUploading) return;

        if (files.length === 0) {
            setErrorMsg('Please provide at least one document to upload.');
            return;
        }

        setIsUploading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('grade', grade);
            formData.append('math', math);

            files.forEach((f) => {
                formData.append('documents', f.file);
            });

            await api.post('/papers', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Reset form fields after successful upload
            setTitle('');
            setGrade('');
            setMath('');
            files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
            setFiles([]);
            setSuccessMsg('Paper uploaded successfully!');
            navigate('/profile')
        } catch (error: any) {
            console.error('Failed to upload paper:', error);
            setErrorMsg(error.response?.data?.message || 'Failed to complete the upload. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    // Return null while redirecting unauthenticated users
    if (!user) return null;

    return (
        <div className="w-full max-w-5xl mx-auto p-4 font-sans text-gray-900">
            <form onSubmit={handleFormSubmit} className="w-full border border-gray-200 p-6 shadow-sm">
                {errorMsg && (
                    <div className="border border-red-300 p-3 mb-4 text-sm text-red-600 bg-red-50 flex items-center gap-2">
                        <AlertCircle size={16} />
                        <span><span className='font-bold'>Utlwa sefela: </span>{errorMsg}</span>
                    </div>
                )}

                {successMsg && (
                    <div className="border border-green-300 p-3 mb-4 text-sm text-green-700 bg-green-50 flex items-center gap-2">
                        <span><span className='font-bold'>Utlwa sefela: </span>{successMsg}</span>
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 border border-gray-300 bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {user?.profilePicture ? (
                                <img
                                    src={user.profilePicture}
                                    alt={`${user.username}'s profile`}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-sm font-bold text-gray-500 uppercase">
                                    {user?.username ? user.username.charAt(0) : '?'}
                                </span>
                            )}
                        </div>
                        <div>
                            <span className="text-xs uppercase font-bold text-gray-400 tracking-wider block">New Upload Mode</span>
                            <span className="text-xs text-gray-500">by <strong className="text-gray-700">{user?.username || 'Anonymous'}</strong></span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isUploading}
                        className={`flex items-center gap-2 text-white px-5 py-2 text-sm font-semibold transition-colors uppercase tracking-tight w-full sm:w-auto justify-center ${
                            isUploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-black hover:bg-gray-800'
                        }`}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Uploading paper...
                            </>
                        ) : (
                            <>
                                <UploadIcon size={16} />
                                Create Upload
                            </>
                        )}
                    </button>
                </div>

                {/* Input Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Upload Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            disabled={isUploading}
                            className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black transition-colors"
                            placeholder="Enter paper title..."
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Grade / Level</label>
                        <select value={grade} onChange={(e) => setGrade(e.target.value)} name="grade" className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black transition-colors">
                            <option value="Grade 8">Grade 8</option>
                            <option value="Grade 9">Grade 9</option>
                            <option value="Grade 10">Grade 10</option>
                            <option value="Grade 11">Grade 11</option>
                            <option value="Grade 12">Grade 12</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Math Type</label>
                        {/* <input
                            type="text"
                            value={math}
                            onChange={(e) => setMath(e.target.value)}
                            required
                            disabled={isUploading}
                            className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black transition-colors"
                            placeholder="e.g. Pure Math, Statistics"
                        /> */}
                        <select value={math} onChange={(e) => setMath(e.target.value)} name="math" className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black transition-colors">
                            <option value="Pure">Pure Math</option>
                            <option value="Lit">Math Lit</option>
                        </select>
                    </div>
                </div>

                {/* Hidden File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={isUploading}
                />

                {/* Attached Documents Carousel Section */}
                <div className="mb-2">
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                            Attached Documents ({files.length})
                        </label>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="flex items-center gap-1.5 border border-gray-300 px-3 py-1 text-xs font-bold uppercase tracking-tight hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                            <Plus size={14} />
                            Add Files
                        </button>
                    </div>

                    {files.length === 0 ? (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border border-dashed border-gray-300 p-8 text-center text-gray-500 bg-gray-50 text-sm cursor-pointer hover:bg-gray-100 transition-colors flex flex-col items-center justify-center gap-2"
                        >
                            <UploadIcon size={24} className="text-gray-400" />
                            <span>No files selected. Click here to select material to upload. <span className="text-green-600 font-bold">You can upload ANYTHING</span> (PDF, VIDEO, PICTURES, AUDIO, etc.)</span>
                        </div>
                    ) : (
                        <div className="relative group">
                            <button
                                type="button"
                                onClick={() => scroll('left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 p-2 hover:bg-gray-50 text-black shadow-sm"
                                aria-label="Previous file"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            <div
                                ref={sliderRef}
                                className="flex gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory px-10 py-2 scroll-smooth"
                                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                            >
                                {files.map((item) => {
                                    const isThisFileDeleting = deletingFiles[item.id] || false;

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex-none w-64 h-80 border border-gray-200 bg-gray-50 flex flex-col justify-between snap-start"
                                        >
                                            <div className="w-full h-56 bg-gray-100 flex items-center justify-center overflow-hidden border-b border-gray-200 relative group/item">
                                                {item.isImage ? (
                                                    <img
                                                        src={item.previewUrl}
                                                        alt={item.file.name}
                                                        className="w-full h-full object-cover object-center"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center gap-2 text-gray-400">
                                                        <FileText size={48} strokeWidth={1.5} />
                                                        <span className="uppercase font-bold text-xs tracking-widest bg-gray-200 text-gray-600 px-2 py-0.5">
                                                            .{item.extension || 'file'}
                                                        </span>
                                                    </div>
                                                )}

                                                <a
                                                    href={item.previewUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="absolute top-2 right-2 p-1.5 bg-white border border-gray-200 hover:bg-gray-50"
                                                    title="Preview file"
                                                >
                                                    <ExternalLink size={14} className="text-gray-600" />
                                                </a>
                                            </div>

                                            <div className="p-3 flex flex-col justify-between flex-grow bg-white">
                                                <p className="text-xs font-medium text-gray-700 truncate mb-2" title={item.file.name}>
                                                    {item.file.name}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteFile(item.id)}
                                                    disabled={isThisFileDeleting || isUploading}
                                                    className={`w-full flex items-center justify-center gap-2 border py-1.5 text-xs font-bold uppercase transition-colors ${
                                                        isThisFileDeleting || isUploading
                                                            ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed'
                                                            : 'border-red-600 text-red-600 hover:bg-red-600 hover:text-white'
                                                    }`}
                                                >
                                                    {isThisFileDeleting ? (
                                                        <>
                                                            <Loader2 size={12} className="animate-spin" />
                                                            Removing...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Trash2 size={12} />
                                                            Remove File
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                onClick={() => scroll('right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 p-2 hover:bg-gray-50 text-black shadow-sm"
                                aria-label="Next file"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
};

export default Post;