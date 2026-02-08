

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSheetStore } from '../store/sheetStore';
import type { Topic, Question } from '../store/sheetStore';
import { SortableQuestion } from './SortableQuestion';
import { GripVertical, ChevronDown, Plus, Trash2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SortableTopicProps {
    topic: Topic;
    questions: Question[];
    onAddQuestion?: () => void;
}

export function SortableTopic({ topic, questions, onAddQuestion }: SortableTopicProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: topic.id,
        data: {
            type: 'Topic',
            topic
        }
    });

    // const addQuestion = useSheetStore(state => state.addQuestion); // Not using direct add anymore
    const deleteTopic = useSheetStore(state => state.deleteTopic);
    const updateTopic = useSheetStore(state => state.updateTopic);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(topic.title);

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1
    };

    const handleAddQuestion = () => {
        if (onAddQuestion) {
            onAddQuestion();
            setIsExpanded(true);
        }
    };

    const handleEditSubmit = (e: FormEvent) => {
        e.preventDefault();
        updateTopic(topic.id, editTitle);
        setIsEditing(false);
    };


    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`mb-2 bg-[#111] overflow-hidden transition-all ${isDragging ? 'opacity-50' : ''}`}
        >
            <div className="flex items-center justify-between p-4 bg-[#1e1e1e] hover:bg-[#252525] transition-colors group">
                <div className="flex items-center gap-4 flex-1">
                    <div {...attributes} {...listeners} className="cursor-grab text-slate-600 hover:text-slate-400">
                        <GripVertical size={16} />
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex-1 text-left flex items-center gap-3"
                    >
                        {isEditing ? (
                            <form onSubmit={handleEditSubmit} onClick={e => e.stopPropagation()}>
                                <input
                                    className="bg-zinc-800 text-white px-2 py-1 rounded border border-zinc-700 w-full focus:outline-none focus:border-blue-500"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    onBlur={handleEditSubmit}
                                    autoFocus
                                />
                            </form>
                        ) : (
                            <>
                                <h3 className="font-medium text-slate-200 text-lg">{topic.title}</h3>
                                <span className="text-sm text-slate-500 font-mono">
                                    {questions.filter(q => q.isSolved).length} / {questions.length}
                                </span>
                            </>
                        )}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setIsEditing(true)} className="p-2 text-slate-500 hover:text-blue-400 rounded-full hover:bg-white/5 transition-colors" title="Edit Topic">
                            <Edit2 size={16} />
                        </button>
                        <button onClick={handleAddQuestion} className="p-2 text-slate-500 hover:text-green-400 rounded-full hover:bg-white/5 transition-colors" title="Add Question">
                            <Plus size={18} />
                        </button>
                        <button
                            onClick={() => {
                                if (confirm('Delete topic and all its questions?')) {
                                    deleteTopic(topic.id);
                                }
                            }}
                            className="p-2 text-slate-500 hover:text-red-400 rounded-full hover:bg-white/5 transition-colors"
                            title="Delete Topic"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-1 text-slate-500 hover:text-slate-300 transition-transform duration-200"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                        <ChevronDown size={20} />
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="bg-[#111]"
                    >
                        <SortableContext
                            items={questions.map(q => q.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="flex flex-col">
                                {questions.length === 0 && (
                                    <div className="p-8 text-center text-zinc-600 text-sm border-t border-dashed border-zinc-800">
                                        No questions yet. Drop here or add one.
                                    </div>
                                )}
                                {questions.map((question) => (
                                    <div key={question.id} className="border-t border-zinc-800/50 first:border-t-0">
                                        <SortableQuestion
                                            question={question}
                                            topicId={topic.id}
                                        />
                                    </div>
                                ))}
                            </div>
                        </SortableContext>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
