
import { create } from 'zustand';
import initialData from '../data/sheet.json';

export interface Question {
    id: string;
    title: string;
    topic: string;
    subTopic?: string | null;
    difficulty?: string;
    url?: string;
    isSolved?: boolean;
    isStarred?: boolean;
    notes?: string;
}

export interface Topic {
    id: string;
    title: string;
    subTopics: string[];
}

interface SheetState {
    topics: Topic[];
    questions: Record<string, Question[]>;

    addTopic: (title: string) => void;
    deleteTopic: (id: string) => void;
    updateTopic: (id: string, newTitle: string) => void;

    addSubTopic: (topicId: string, subTopicTitle: string) => void;
    deleteSubTopic: (topicId: string, subTopicTitle: string) => void;

    addQuestion: (topicId: string, question: Omit<Question, 'id' | 'topic'>) => void;
    deleteQuestion: (topicId: string, questionId: string) => void;
    updateQuestion: (topicId: string, questionId: string, updates: Partial<Question>) => void;

    reorderTopics: (newOrder: Topic[]) => void;
    reorderQuestions: (topicId: string, newQuestions: Question[]) => void;
    moveQuestion: (questionId: string, sourceTopicId: string, destTopicId: string, newIndex: number) => void;
}


interface SheetConfig {
    topicOrder: string[];
    subTopicOrder: Record<string, string[]>;
    questionOrder: string[];
}

interface RawSheet {
    config: SheetConfig;
    [key: string]: any;
}

interface RawData {
    data: {
        sheet: RawSheet;
        questions: any[];
    }
}

const rawData = initialData as unknown as RawData;


const config = rawData.data.sheet.config || { topicOrder: [], subTopicOrder: {}, questionOrder: [] };

let initialTopics: Topic[] = [];
if (config.topicOrder && config.topicOrder.length > 0) {
    initialTopics = config.topicOrder.map((t) => ({
        id: t,
        title: t,
        subTopics: config.subTopicOrder?.[t] || []
    }));
}

const initialQuestionsMap: Record<string, Question[]> = {};

(rawData.data.questions || []).forEach((q: any) => {
    const topicId = q.topic;
    if (!topicId) return;

    if (!initialQuestionsMap[topicId]) {
        initialQuestionsMap[topicId] = [];
    }

    initialQuestionsMap[topicId].push({
        id: q._id,
        title: q.title || q.questionId?.title || "Untitled",
        topic: topicId,
        subTopic: q.subTopic,
        difficulty: q.questionId?.difficulty || "Medium",
        url: q.questionId?.problemUrl || q.resource,
        isSolved: q.isSolved || false
    });
});

if (initialTopics.length === 0) {
    const topicSet = new Set(Object.keys(initialQuestionsMap));
    initialTopics = Array.from(topicSet).map(t => ({
        id: t,
        title: t,
        subTopics: []
    }));
} else {
    const existingTopicIds = new Set(initialTopics.map(t => t.id));
    Object.keys(initialQuestionsMap).forEach(topicId => {
        if (!existingTopicIds.has(topicId)) {
            initialTopics.push({ id: topicId, title: topicId, subTopics: [] });
        }
    });
}

const questionOrderMap = new Map((config.questionOrder || []).map((id: string, index: number) => [id, index]));

Object.keys(initialQuestionsMap).forEach(topicId => {
    initialQuestionsMap[topicId].sort((a, b) => {
        const orderA = questionOrderMap.get(a.id) ?? Infinity;
        const orderB = questionOrderMap.get(b.id) ?? Infinity;
        return (orderA as number) - (orderB as number);
    });
});


export const useSheetStore = create<SheetState>((set) => ({
    topics: initialTopics,
    questions: initialQuestionsMap,

    addTopic: (title) => set((state) => {
        const newTopic: Topic = { id: title, title, subTopics: [] };
        return {
            topics: [newTopic, ...state.topics],
            questions: { ...state.questions, [title]: [] }
        };
    }),

    deleteTopic: (id) => set((state) => {
        const { [id]: _, ...remainingQuestions } = state.questions;
        return {
            topics: state.topics.filter(t => t.id !== id),
            questions: remainingQuestions
        };
    }),

    updateTopic: (id, newTitle) => set((state) => {
        const newQuestions = { ...state.questions };
        if (newQuestions[id]) {
            newQuestions[newTitle] = newQuestions[id].map(q => ({ ...q, topic: newTitle }));
            delete newQuestions[id];
        }

        return {
            topics: state.topics.map(t => t.id === id ? { ...t, id: newTitle, title: newTitle } : t),
            questions: newQuestions
        };
    }),

    addSubTopic: (topicId, subTopic) => set((state) => ({
        topics: state.topics.map(t => t.id === topicId ? { ...t, subTopics: [...t.subTopics, subTopic] } : t)
    })),

    deleteSubTopic: (topicId, subTopic) => set((state) => ({
        topics: state.topics.map(t => t.id === topicId ? { ...t, subTopics: t.subTopics.filter(st => st !== subTopic) } : t)
    })),

    addQuestion: (topicId, question) => set((state) => {
        const newQ: Question = { ...question, id: crypto.randomUUID(), topic: topicId };
        return {
            questions: {
                ...state.questions,
                [topicId]: [newQ, ...(state.questions[topicId] || [])]
            }
        };
    }),

    deleteQuestion: (topicId, questionId) => set((state) => ({
        questions: {
            ...state.questions,
            [topicId]: state.questions[topicId].filter(q => q.id !== questionId)
        }
    })),

    updateQuestion: (topicId, questionId, updates) => set((state) => ({
        questions: {
            ...state.questions,
            [topicId]: state.questions[topicId].map(q => q.id === questionId ? { ...q, ...updates } : q)
        }
    })),

    reorderTopics: (newOrder) => set({ topics: newOrder }),

    reorderQuestions: (topicId, newQuestions) => set((state) => ({
        questions: { ...state.questions, [topicId]: newQuestions }
    })),

    moveQuestion: (questionId, sourceTopicId, destTopicId, newIndex) => set((state) => {
        const sourceQuestions = [...(state.questions[sourceTopicId] || [])];
        const destQuestions = sourceTopicId === destTopicId ? sourceQuestions : [...(state.questions[destTopicId] || [])];

        const questionIndex = sourceQuestions.findIndex(q => q.id === questionId);
        if (questionIndex === -1) return {};

        const [question] = sourceQuestions.splice(questionIndex, 1);
        question.topic = destTopicId;

        if (sourceTopicId === destTopicId) {
            sourceQuestions.splice(newIndex, 0, question);
            return {
                questions: { ...state.questions, [sourceTopicId]: sourceQuestions }
            };
        } else {
            destQuestions.splice(newIndex, 0, question);
            return {
                questions: {
                    ...state.questions,
                    [sourceTopicId]: sourceQuestions,
                    [destTopicId]: destQuestions
                }
            };
        }
    })

}));
