
import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import type {
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  DropAnimation
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { useSheetStore } from './store/sheetStore';
import type { Topic, Question } from './store/sheetStore';
import { SortableTopic } from './components/SortableTopic';
import { SortableQuestion } from './components/SortableQuestion';
import { Plus } from 'lucide-react';
import { Modal } from './components/Modal';
import { TopicForm } from './components/TopicForm';
import { QuestionForm } from './components/QuestionForm';

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5',
      },
    },
  }),
};

function App() {
  const topics = useSheetStore(state => state.topics);
  const questions = useSheetStore(state => state.questions);
  const reorderTopics = useSheetStore(state => state.reorderTopics);
  const reorderQuestions = useSheetStore(state => state.reorderQuestions);
  const moveQuestion = useSheetStore(state => state.moveQuestion);
  const addQuestion = useSheetStore(state => state.addQuestion);
  const addTopic = useSheetStore(state => state.addTopic);


  type ActiveData =
    | { type: 'Topic'; topic: Topic }
    | { type: 'Question'; question: Question; topicId: string };

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<ActiveData | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setActiveData(active.data.current as ActiveData);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    if (!activeType || !overType) return;


    // Moving question between topics
    if (activeType === 'Question' && (overType === 'Topic' || overType === 'Question')) {
      const activeTopicId = active.data.current?.topicId;
      const overTopicId = overType === 'Topic'
        ? over.id
        : over.data.current?.topicId;

      if (activeTopicId !== overTopicId) {

      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveData(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    if (activeType === 'Topic' && overType === 'Topic') {
      const oldIndex = topics.findIndex(t => t.id === activeId);
      const newIndex = topics.findIndex(t => t.id === overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderTopics(arrayMove(topics, oldIndex, newIndex));
      }
    } else if (activeType === 'Question') {
      const activeTopicId = active.data.current?.topicId;
      const overTopicId = overType === 'Topic' ? overId : over.data.current?.topicId;

      if (activeTopicId && overTopicId) {
        if (activeTopicId === overTopicId) {
          const theseQuestions = questions[activeTopicId];
          const oldIndex = theseQuestions.findIndex(q => q.id === activeId);
          const newIndex = theseQuestions.findIndex(q => q.id === overId);
          if (oldIndex !== -1 && newIndex !== -1) {
            reorderQuestions(activeTopicId, arrayMove(theseQuestions, oldIndex, newIndex));
          }
        } else {
          const destQuestions = questions[overTopicId as string] || [];
          let newIndex;
          if (overType === 'Topic') {
            newIndex = destQuestions.length;
          } else {
            const overIndex = destQuestions.findIndex(q => q.id === overId);
            const isBelowOverItem = over && active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height;
            const modifier = isBelowOverItem ? 1 : 0;
            newIndex = overIndex >= 0 ? overIndex + modifier : destQuestions.length;
          }

          moveQuestion(activeId as string, activeTopicId, overTopicId as string, newIndex);
        }
      }
    }
  };


  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);

  const handleAddTopicSubmit = (title: string) => {
    addTopic(title);
    setIsTopicModalOpen(false);
  };

  const [activeTopicForQuestion, setActiveTopicForQuestion] = useState<string | null>(null);

  const handleAddQuestionSubmit = (data: { title: string; difficulty: string; url?: string; subTopic?: string }) => {
    if (activeTopicForQuestion) {
      addQuestion(activeTopicForQuestion, {
        ...data,
        isSolved: false
      });
      setActiveTopicForQuestion(null);
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-6 px-8 w-full bg-[#0f172a]">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-pink-500 mb-2">
          Question Tracker
        </h1>
        <p className="text-slate-400">Master your DSA preparation with style</p>
      </header>

      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsTopicModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow transition-colors font-medium">
          <Plus size={18} /> New Topic
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={topics.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {topics.map((topic) => (
              <SortableTopic
                key={topic.id}
                topic={topic}
                questions={questions[topic.id] || []}
                onAddQuestion={() => setActiveTopicForQuestion(topic.id)}
              />
            ))}
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={dropAnimation}>
          {activeId && activeData?.type === 'Topic' && (
            <div className="opacity-90">
              <SortableTopic
                topic={activeData.topic!}
                questions={questions[activeData.topic!.id] || []}
                onAddQuestion={() => { }}
              />
            </div>
          )}
          {activeId && activeData?.type === 'Question' && (
            <div className="opacity-90">
              <SortableQuestion
                question={activeData.question!}
                topicId={activeData.topicId!}
              />
            </div>
          )}
        </DragOverlay>

        <Modal
          isOpen={isTopicModalOpen}
          onClose={() => setIsTopicModalOpen(false)}
          title="Add New Topic"
        >
          <TopicForm
            onSubmit={handleAddTopicSubmit}
            onCancel={() => setIsTopicModalOpen(false)}
          />
        </Modal>

        <Modal
          isOpen={!!activeTopicForQuestion}
          onClose={() => setActiveTopicForQuestion(null)}
          title="Add New Question"
        >
          <QuestionForm
            onSubmit={handleAddQuestionSubmit}
            onCancel={() => setActiveTopicForQuestion(null)}
          />
        </Modal>
      </DndContext>
    </div>
  )
}

export default App
