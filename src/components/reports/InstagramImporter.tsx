import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Send, Loader2, AlertCircle, CheckCircle2, Plus, X } from 'lucide-react';
import apiClient from '../../services/api-client';

interface InstagramImporterProps {
    onImportSuccess: (posts: any[]) => void;
}

const InstagramImporter: React.FC<InstagramImporterProps> = ({ onImportSuccess }) => {
    const [view, setView] = useState<'single' | 'bulk'>('single');
    const [postUrl, setPostUrl] = useState('');
    const [bulkUrls, setBulkUrls] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const handleSingleImport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!postUrl) return;

        setIsLoading(true);
        setStatus(null);

        try {
            const response = await apiClient.post('/api/social/instagram/import', {
                url: postUrl
            });

            setStatus({ type: 'success', message: 'Post imported successfully!' });
            setPostUrl('');

            const now = new Date();
            const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

            // Map to the Report format expected by Reports page
            const newReport = {
                id: Date.now(),
                title: `Imported from ${response.data.author_name}`,
                description: response.data.title || "Instagram Post Content",
                type: 'safety',
                date: formattedDate,
                image: response.data.thumbnail_url || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop",
                author: response.data.author_name,
                platform: 'instagram',
                html: response.data.html
            };

            onImportSuccess([newReport]);
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail || 'Failed to import post. Check if the post is public.';
            setStatus({ type: 'error', message: errorMsg });
        } finally {
            setIsLoading(false);
        }
    };

    const handleBulkImport = async () => {
        const urls = bulkUrls
            .split('\n')
            .map(url => url.trim())
            .filter(url => url.length > 0);

        if (urls.length === 0) return;

        setIsLoading(true);
        setStatus(null);

        try {
            const response = await apiClient.post('/api/social/instagram/import-bulk', {
                urls
            });

            const successful = response.data.results.filter((r: any) => r.success);
            const now = new Date();
            const formattedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

            const importedReports = successful.map((r: any) => ({
                id: Date.now() + Math.random(),
                title: `Imported from ${r.data.author_name}`,
                description: r.data.title || "Instagram Post Content",
                type: 'safety',
                date: formattedDate,
                image: r.data.thumbnail_url || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=800&auto=format&fit=crop",
                author: r.data.author_name,
                platform: 'instagram',
                html: r.data.html
            }));

            onImportSuccess(importedReports);
            setBulkUrls('');
            setStatus({
                type: 'success',
                message: `Successfully imported ${successful.length} posts. ${response.data.failed} failed.`
            });
        } catch (err: any) {
            setStatus({ type: 'error', message: 'Bulk import failed. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full bg-card border border-border rounded-3xl overflow-hidden shadow-xl mb-12">
            <div className="bg-primary/5 p-6 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Instagram size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold font-heading">Import Instagram Posts</h2>
                        <p className="text-xs text-foreground/50 font-medium">Auto-generate reports from social media</p>
                    </div>
                </div>
                <div className="flex bg-stat-card p-1 rounded-xl border border-border">
                    <button
                        onClick={() => setView('single')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'single' ? 'bg-primary text-white shadow-md' : 'text-foreground/50 hover:text-foreground'}`}
                    >
                        Single
                    </button>
                    <button
                        onClick={() => setView('bulk')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'bulk' ? 'bg-primary text-white shadow-md' : 'text-foreground/50 hover:text-foreground'}`}
                    >
                        Bulk
                    </button>
                </div>
            </div>

            <div className="p-8">
                <AnimatePresence mode='wait'>
                    {view === 'single' ? (
                        <motion.form
                            key="single"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            onSubmit={handleSingleImport}
                            className="space-y-4"
                        >
                            <div className="relative">
                                <input
                                    type="url"
                                    required
                                    placeholder="Paste Instagram post URL here..."
                                    value={postUrl}
                                    onChange={(e) => setPostUrl(e.target.value)}
                                    className="w-full bg-stat-card border border-border rounded-2xl px-5 py-4 pl-12 outline-none focus:border-primary transition-all font-medium text-sm"
                                />
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30">
                                    <Instagram size={20} />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading || !postUrl}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                {isLoading ? 'Importing...' : 'Start Import'}
                            </button>
                        </motion.form>
                    ) : (
                        <motion.div
                            key="bulk"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                        >
                            <textarea
                                placeholder="Paste multiple URLs (one per line)..."
                                value={bulkUrls}
                                onChange={(e) => setBulkUrls(e.target.value)}
                                rows={4}
                                className="w-full bg-stat-card border border-border rounded-2xl px-5 py-4 outline-none focus:border-primary transition-all font-medium text-sm resize-none custom-scrollbar"
                            />
                            <button
                                onClick={handleBulkImport}
                                disabled={isLoading || !bulkUrls.trim()}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                                {isLoading ? 'Processing Bulk Import...' : 'Import Multiple Posts'}
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {status && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mt-6 p-4 rounded-2xl flex items-start gap-3 ${status.type === 'success' ? 'bg-green-500/10 text-green-600 border border-green-500/20' : 'bg-red-500/10 text-red-600 border border-red-500/20'}`}
                    >
                        {status.type === 'success' ? <CheckCircle2 size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
                        <div className="flex-1 flex justify-between items-center">
                            <span className="text-sm font-bold">{status.message}</span>
                            <button onClick={() => setStatus(null)} className="text-foreground/40 hover:text-foreground">
                                <X size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}

                <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-8 h-8 rounded-full border-2 border-card bg-stat-card overflow-hidden">
                                    <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="user" className="w-full h-full object-cover opacity-60" />
                                </div>
                            ))}
                        </div>
                        <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">Used by official responders</p>
                    </div>
                    <div className="text-xs font-bold text-primary flex items-center gap-2 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
                        <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                        Meta Dev API Connected
                    </div>
                </div>
            </div>

            {/* Load Instagram Embed Script */}
            <script async defer src="//www.instagram.com/embed.js" />
        </div>
    );
};

export default InstagramImporter;
