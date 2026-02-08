
import React, { useState } from 'react';

interface QuestionFormProps {
    initialData?: {
        title: string;
        difficulty: string;
        url?: string;
        subTopic?: string;
    };
    onSubmit: (data: { title: string; difficulty: string; url?: string; subTopic?: string }) => void;
    onCancel: () => void;
}

export const QuestionForm = ({ initialData, onSubmit, onCancel }: QuestionFormProps) => {
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        difficulty: initialData?.difficulty || 'Medium',
        url: initialData?.url || '',
        subTopic: initialData?.subTopic || ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.title.trim()) {
            onSubmit({
                ...formData,
                title: formData.title.trim(),
                url: formData.url.trim() || undefined,
                subTopic: formData.subTopic.trim() || undefined
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="q-title" className="block text-sm font-medium text-slate-400 mb-1">
                    Question Title
                </label>
                <input
                    id="q-title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="e.g. Two Sum"
                    autoFocus
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="difficulty" className="block text-sm font-medium text-slate-400 mb-1">
                        Difficulty
                    </label>
                    <select
                        id="difficulty"
                        value={formData.difficulty}
                        onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="subtopic" className="block text-sm font-medium text-slate-400 mb-1">
                        Sub-Topic (Optional)
                    </label>
                    <input
                        id="subtopic"
                        type="text"
                        value={formData.subTopic}
                        onChange={(e) => setFormData({ ...formData, subTopic: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        placeholder="e.g. Arrays"
                    />
                </div>
            </div>

            <div>
                <label htmlFor="url" className="block text-sm font-medium text-slate-400 mb-1">
                    Problem URL (Optional)
                </label>
                <input
                    id="url"
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="https://leetcode.com/problems/..."
                />
            </div>

            <div className="flex justify-end gap-2 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={!formData.title.trim()}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {initialData ? 'Update Question' : 'Add Question'}
                </button>
            </div>
        </form>
    );
};
