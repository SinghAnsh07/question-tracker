
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSheetStore } from '../store/sheetStore';
import type { Question } from '../store/sheetStore';
import { GripVertical, Trash2, CheckCircle2, Circle, Youtube, Star, FileText, Code2 } from 'lucide-react';

interface SortableQuestionProps {
    question: Question;
    topicId: string;
}

export function SortableQuestion({ question, topicId }: SortableQuestionProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: question.id,
        data: {
            type: 'Question',
            question,
            topicId
        }
    });

    const deleteQuestion = useSheetStore(state => state.deleteQuestion);
    const updateQuestion = useSheetStore(state => state.updateQuestion);

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1
    };

    const toggleSolved = () => {
        updateQuestion(topicId, question.id, { isSolved: !question.isSolved });
    };

    const toggleStarred = () => {
        updateQuestion(topicId, question.id, { isStarred: !question.isStarred });
    };

    const getDifficultyColor = (diff?: string) => {
        switch (diff?.toLowerCase()) {
            case 'easy': return 'text-green-500';
            case 'medium': return 'text-yellow-500';
            case 'hard': return 'text-red-500';
            default: return 'text-slate-500';
        }
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group flex items-center gap-4 py-3 px-4 bg-[#111] hover:bg-[#1a1a1a] transition-colors`}
        >
            <div {...attributes} {...listeners} className="cursor-grab text-zinc-600 hover:text-zinc-400">
                <GripVertical size={16} />
            </div>

            <button onClick={toggleSolved} className={`transition-colors ${question.isSolved ? 'text-green-500' : 'text-zinc-600 hover:text-green-500'}`}>
                {question.isSolved ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </button>

            <div className="flex-1 min-w-0">
                <h4 className={`text-slate-200 font-medium truncate ${question.isSolved ? 'line-through text-slate-500' : ''}`}>
                    {question.title}
                </h4>
            </div>

            <div className="flex items-center gap-6">
                {question.url && (
                    <a
                        href={question.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-500 hover:text-blue-400 transition-colors"
                        title="View Problem"
                    >
                        <Code2 size={18} />
                    </a>
                )}

                <span className={`text-sm font-medium w-16 text-center ${getDifficultyColor(question.difficulty)}`}>
                    {question.difficulty || 'Medium'}
                </span>

                <div className="text-red-600 cursor-pointer opacity-80 hover:opacity-100">
                    <Youtube size={20} />
                </div>

                {/* Tags / Subtopics */}
                <div className="flex gap-2">
                    <span className="px-2 py-1 bg-zinc-800 text-zinc-400 text-xs rounded border border-zinc-700">
                        {question.subTopic || 'Arrays'}
                    </span>
                </div>

                <button
                    onClick={toggleStarred}
                    className={`transition-colors ${question.isStarred ? 'text-yellow-500 fill-yellow-500' : 'text-zinc-600 hover:text-yellow-500'}`}
                >
                    <Star size={18} fill={question.isStarred ? "currentColor" : "none"} />
                </button>

                <button className="text-zinc-600 hover:text-slate-300">
                    <FileText size={18} />
                </button>

                <button
                    onClick={() => deleteQuestion(topicId, question.id)}
                    className="text-zinc-700 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete Question"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
};
