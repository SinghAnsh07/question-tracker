
import React, { useState } from 'react';

interface TopicFormProps {
    initialTitle?: string;
    onSubmit: (title: string) => void;
    onCancel: () => void;
}

export const TopicForm = ({ initialTitle = '', onSubmit, onCancel }: TopicFormProps) => {
    const [title, setTitle] = useState(initialTitle);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim()) {
            onSubmit(title.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-400 mb-1">
                    Topic Title
                </label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="e.g. Arrays, Dynamic Programming"
                    autoFocus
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
                    disabled={!title.trim()}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {initialTitle ? 'Update Topic' : 'Add Topic'}
                </button>
            </div>
        </form>
    );
};
