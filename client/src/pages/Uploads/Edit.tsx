import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FileText, ExternalLink, Trash2, Save, Loader2, AlertCircle, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { Upload } from '../../config/types';
import api from '../../config/api';

const Edit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const sliderRef = useRef<HTMLDivElement>(null);

    const [upload, setUpload] = useState<Upload | null>(null);
    const [title, setTitle] = useState('');
    const [grade, setGrade] = useState('');
    const [math, setMath] = useState('');
    const [documents, setDocuments] = useState<any[]>([]);
    const [newFiles, setNewFiles] = useState<File[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [deletedDocUrls, setDeletedDocUrls] = useState<string[]>([]);

    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        const fetchUpload = async () => {
            setIsLoading(true);
            try {
                const response = await api.get(`/papers/${id}`);
                const data = response.data.upload || response.data;
                setUpload(data);
                setTitle(data.title || '');
                setGrade(data.grade || '');
                setMath(data.math || '');
                setDocuments(data.documents || []);
            } catch (err: any) {
                console.error("Failed to fetch upload:", err);
                setErrorMsg("Failed to load upload details.");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchUpload();
        }
    }, [id]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 size={32} className="animate-spin text-black" />
            </div>
        );
    }

    if (!upload) {
        return (
            <div className="border border-red-300 p-6 text-center text-red-600 bg-red-50 flex items-center justify-center gap-2 m-4">
                <AlertCircle size={20} />
                <span className="font-bold">Not Found:</span> The requested upload does not exist.
            </div>
        );
    }

    const isOwner = user?.id === upload.user?.id;

    if (!isOwner) {
        return (
            <div className="border border-red-300 p-6 text-center text-red-600 bg-red-50 flex items-center justify-center gap-2 m-4">
                <AlertCircle size={20} />
                <span className="font-bold">Access Denied:</span> You do not have permission to edit this upload.
            </div>
        );
    }

    const getFileInfo = (url: string) => {
        const decodedUrl = decodeURIComponent(url);
        const fileName = decodedUrl.substring(decodedUrl.lastIndexOf('/') + 1).split('?')[0];
        const extension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
        return { fileName, extension };
    };

    const isImage = (extension: string) => {
        return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension);
    };

    const scroll = (direction: 'left' | 'right') => {
        if (sliderRef.current) {
            const { scrollLeft, clientWidth } = sliderRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            sliderRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    const handleDeleteExistingFile = (url: string) => {
        setDeletedDocUrls(prev => [...prev, url]);
        setDocuments(prev => prev.filter(doc => doc.url !== url));
    };

    const handleNewFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            setNewFiles(prev => [...prev, ...filesArray]);
        }
    };

    const handleRemoveNewFile = (index: number) => {
        setNewFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSaving) return;

        setIsSaving(true);
        setErrorMsg(null);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('grade', grade);
            formData.append('math', math);

            deletedDocUrls.forEach(url => {
                formData.append('toDelete', url);
            });

            newFiles.forEach(file => {
                formData.append('documents', file);
            });

            await api.put(`/papers/${upload.id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            navigate(`/upload/detail/${upload.id}`);
        } catch (error: any) {
            console.error("Failed to update upload:", error);
            setErrorMsg(error.response?.data?.message || "Failed to update the upload. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const deleteUpload = async() => {
        const c = prompt("Type 'yes' to comfirm deletion of this upload:")
        if (c?.toLocaleLowerCase()) {
            try {
                setDeleting(true)
                    const res = await api.delete(`/papers/${id}`)
                    if (res.status === 200) {
                        navigate(`/upload/detail/${id}`);
                    }
                } catch (err: any) {
                    console.error("Failed to delete upload:", err)
                    setErrorMsg(err.response?.data?.message || "Failed to delete the upload. Please try again.");
                } finally {
                setDeleting(false)}
        } else {
            console.log("Did not delete? Okay bruh")
        }
    }

    return (
        <form onSubmit={handleFormSubmit} className="max-w-4xl mx-auto m-4 border border-slate-600 p-4 text-gray-900 font-sans">

            {errorMsg && (
                <div className="border border-red-300 p-3 mb-4 text-sm text-red-600 bg-red-50 flex items-center gap-2">
                    <AlertCircle size={16} />
                    <span>{errorMsg}</span>
                </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-600">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 border border-slate-600 bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                        {upload.user?.profilePicture ? (
                            <img
                                src={upload.user.profilePicture}
                                alt={`${upload.user.username}'s profile`}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-sm font-bold text-gray-500 uppercase">
                                {upload.user?.username ? upload.user.username.charAt(0) : '?'}
                            </span>
                        )}
                    </div>
                    <div>
                        <span className="text-xs uppercase font-bold text-gray-500 tracking-wider block">Edit Upload</span>
                        <span className="text-xs text-gray-500">by <strong className="text-gray-700">{upload.user?.username || 'Anonymous'}</strong></span>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        disabled={isSaving}
                        className="px-4 py-2 text-sm font-semibold border border-slate-600 hover:bg-gray-50 uppercase tracking-tight disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className={`flex items-center gap-2 text-white px-4 py-2 text-sm font-semibold transition-colors uppercase tracking-tight ${isSaving ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                            }`}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Saving changes...
                            </>
                        ) : (
                            <>
                                <Save size={16} />
                                Save Upload
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="md:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Upload Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        disabled={isSaving}
                        className="w-full border border-slate-600 p-2 text-sm focus:outline-none focus:border-black transition-colors"
                        placeholder="Enter dynamic title..."
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Grade</label>
                    <select disabled={isSaving} required value={grade} onChange={(e) => setGrade(e.target.value)} name="grade" className="w-full border border-slate-600 p-2 text-sm focus:outline-none focus:border-black transition-colors">
                        <option value="Grade 8">Grade 8</option>
                        <option value="Grade 9">Grade 9</option>
                        <option value="Grade 10">Grade 10</option>
                        <option value="Grade 11">Grade 11</option>
                        <option value="Grade 12">Grade 12</option>
                    </select>
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Math Type</label>
                <select 
                    name="math"
                    value={math}
                    onChange={(e) => setMath(e.target.value)}
                    disabled={isSaving}
                    className="w-full border border-slate-600 p-2 text-sm focus:outline-none focus:border-black transition-colors">
                    <option value="Pure">Pure Math</option>
                    <option value="Lit">Math Lit</option>
                </select>
            </div>

            <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                        Manage Attached Documents ({documents.length + newFiles.length})
                    </label>
                    <label className="cursor-pointer bg-black text-white hover:bg-gray-800 text-xs font-bold uppercase px-3 py-1.5 flex items-center gap-1 transition-colors">
                        <Plus size={14} /> Add Files
                        <input
                            type="file"
                            multiple
                            onChange={handleNewFileChange}
                            disabled={isSaving}
                            className="hidden"
                        />
                    </label>
                </div>

                {documents.length === 0 && newFiles.length === 0 ? (
                    <div className="border border-dashed border-slate-600 p-6 text-center text-gray-500 bg-gray-50 text-sm">
                        No files attached. Add new files using the button above.
                    </div>
                ) : (
                    <div className="relative group">
                        <button
                            type="button"
                            onClick={() => scroll('left')}
                            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-slate-600 p-2 hover:bg-gray-50 text-black shadow-sm"
                            aria-label="Previous file"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div
                            ref={sliderRef}
                            className="flex gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory px-10 py-2 scroll-smooth"
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        >
                            {/* Existing Documents */}
                            {documents.map((doc) => {
                                const { fileName, extension } = getFileInfo(doc.url);
                                const isImg = isImage(extension);

                                return (
                                    <div
                                        key={doc.id || doc.url}
                                        className="flex-none w-64 h-80 border border-slate-600 bg-gray-50 flex flex-col justify-between snap-start"
                                    >
                                        <div className="w-full h-56 bg-gray-100 flex items-center justify-center overflow-hidden border-b border-slate-600 relative group/item">
                                            {isImg ? (
                                                <img
                                                    src={doc.url}
                                                    alt={fileName}
                                                    className="w-full h-full object-cover object-center"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-gray-400">
                                                    <FileText size={48} strokeWidth={1.5} />
                                                    <span className="uppercase font-bold text-xs tracking-widest bg-gray-200 text-gray-600 px-2 py-0.5">
                                                        .{extension || 'file'}
                                                    </span>
                                                </div>
                                            )}

                                            <a
                                                href={doc.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="absolute top-2 right-2 p-1.5 bg-white border border-slate-600 hover:bg-gray-50"
                                                title="Open file in new tab"
                                            >
                                                <ExternalLink size={14} className="text-gray-600" />
                                            </a>
                                        </div>

                                        <div className="p-3 flex flex-col justify-between flex-grow bg-white">
                                            <p className="text-xs font-medium text-gray-700 truncate mb-2" title={fileName}>
                                                {fileName}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteExistingFile(doc.url)}
                                                disabled={isSaving}
                                                className="w-full flex items-center justify-center gap-2 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 text-xs font-bold uppercase transition-colors"
                                            >
                                                <Trash2 size={12} />
                                                Remove File
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Newly Added Local Files */}
                            {newFiles.map((file, index) => {
                                const extension = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
                                const isImg = isImage(extension);
                                const previewUrl = isImg ? URL.createObjectURL(file) : null;

                                return (
                                    <div
                                        key={`new-${index}`}
                                        className="flex-none w-64 h-80 border border-green-300 bg-green-50 flex flex-col justify-between snap-start"
                                    >
                                        <div className="w-full h-56 bg-gray-100 flex items-center justify-center overflow-hidden border-b border-slate-600 relative">
                                            {isImg && previewUrl ? (
                                                <img
                                                    src={previewUrl}
                                                    alt={file.name}
                                                    className="w-full h-full object-cover object-center"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-gray-400">
                                                    <FileText size={48} strokeWidth={1.5} />
                                                    <span className="uppercase font-bold text-xs tracking-widest bg-green-200 text-green-800 px-2 py-0.5">
                                                        .{extension || 'file'}
                                                    </span>
                                                </div>
                                            )}
                                            <span className="absolute top-2 left-2 bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 uppercase">
                                                New
                                            </span>
                                        </div>

                                        <div className="p-3 flex flex-col justify-between flex-grow bg-white">
                                            <p className="text-xs font-medium text-gray-700 truncate mb-2" title={file.name}>
                                                {file.name}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveNewFile(index)}
                                                disabled={isSaving}
                                                className="w-full flex items-center justify-center gap-2 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 text-xs font-bold uppercase transition-colors"
                                            >
                                                <Trash2 size={12} />
                                                Cancel Add
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() => scroll('right')}
                            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-slate-600 p-2 hover:bg-gray-50 text-black shadow-sm"
                            aria-label="Next file"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}
                <div className="mt-4 p-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-4">
                        Delete the upload
                    </label>
                    {
                        deleting ?
                            <button type='button' disabled className="px-3 py-1 bg-red-800 text-white">
                                DELETING
                            </button>
                            :
                            <button onClick={() => deleteUpload()} type='button' className="px-3 py-1 bg-red-600 text-white">
                                DELETE UPLOAD
                            </button>
                    }
                </div>
            </div>
        </form>
    );
};

export default Edit;