'use client';

import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Card, Column, KanbanData } from '@/types/kanban';
import { getKanbanData, saveKanbanData } from '@/lib/storage';
import KanbanColumn from './KanbanColumn';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function KanbanBoard() {
  const [data, setData] = useState<KanbanData>({ columns: [], cards: [] });
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [aiPrompt, setAiPrompt] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setData(getKanbanData());
  }, []);

  useEffect(() => {
    if (data.columns.length > 0 || data.cards.length > 0) {
      saveKanbanData(data);
    }
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const card = data.cards.find((c) => c.id === active.id);
    if (card) {
      setActiveCard(card);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeCard = data.cards.find((c) => c.id === active.id);
    if (!activeCard) return;

    const overId = over.id.toString();
    const overColumn = data.columns.find((c) => c.id === overId);

    if (overColumn && activeCard.columnId !== overColumn.id) {
      setData((prev) => ({
        ...prev,
        cards: prev.cards.map((card) =>
          card.id === activeCard.id ? { ...card, columnId: overColumn.id } : card
        ),
      }));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const activeCard = data.cards.find((c) => c.id === active.id);
    const overCard = data.cards.find((c) => c.id === over.id);

    if (activeCard && overCard && activeCard.id !== overCard.id) {
      const activeIndex = data.cards.findIndex((c) => c.id === active.id);
      const overIndex = data.cards.findIndex((c) => c.id === over.id);

      setData((prev) => {
        const newCards = arrayMove(prev.cards, activeIndex, overIndex).map((card, index) => ({
          ...card,
          order: index,
        }));
        return { ...prev, cards: newCards };
      });
    }
  };

  const handleAddCard = (columnId: string, title: string) => {
    const columnCards = data.cards.filter((c) => c.columnId === columnId);
    const newCard: Card = {
      id: `card-${Date.now()}`,
      title,
      notes: '',
      columnId,
      order: columnCards.length,
    };
    setData((prev) => ({ ...prev, cards: [...prev.cards, newCard] }));
  };

  const handleUpdateCard = (id: string, updates: Partial<Card>) => {
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((card) => (card.id === id ? { ...card, ...updates } : card)),
    }));
  };

  const handleDeleteCard = (id: string) => {
    setData((prev) => ({ ...prev, cards: prev.cards.filter((card) => card.id !== id) }));
  };

  const handleAddColumn = () => {
    if (newColumnTitle.trim()) {
      const newColumn: Column = {
        id: `column-${Date.now()}`,
        title: newColumnTitle,
        order: data.columns.length,
      };
      setData((prev) => ({ ...prev, columns: [...prev.columns, newColumn] }));
      setNewColumnTitle('');
      setIsAddingColumn(false);
    }
  };

  const handleDeleteColumn = (id: string) => {
    setData((prev) => ({
      columns: prev.columns.filter((col) => col.id !== id),
      cards: prev.cards.filter((card) => card.columnId !== id),
    }));
  };

  const handleGeneratePrompt = async (card: Card) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: card.title }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate prompt');
      }

      const data = await response.json();
      setAiPrompt(data.prompt);
    } catch (error) {
      console.error('Error generating prompt:', error);
      alert('Failed to generate AI prompt. Please check your API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Prompt copied to clipboard!');
  };

  const sortedColumns = [...data.columns].sort((a, b) => a.order - b.order);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white shadow-sm border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project Board</h1>
            <p className="text-gray-600 mt-1">Organize your vibe coding projects</p>
          </div>
          <button
            onClick={() => setIsAddingColumn(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg font-medium"
          >
            <Plus size={20} />
            Add Column
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-x-auto overflow-y-hidden p-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 h-full pb-4">
            <AnimatePresence>
              {sortedColumns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  cards={data.cards.filter((card) => card.columnId === column.id)}
                  onAddCard={handleAddCard}
                  onUpdateCard={handleUpdateCard}
                  onDeleteCard={handleDeleteCard}
                  onDeleteColumn={handleDeleteColumn}
                  onGeneratePrompt={handleGeneratePrompt}
                  canDelete={data.columns.length > 1}
                />
              ))}
            </AnimatePresence>

            {isAddingColumn && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-shrink-0 w-80"
              >
                <div className="bg-gray-100 rounded-lg p-4">
                  <input
                    type="text"
                    value={newColumnTitle}
                    onChange={(e) => setNewColumnTitle(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddColumn()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                    placeholder="Enter column title..."
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddColumn}
                      className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingColumn(false);
                        setNewColumnTitle('');
                      }}
                      className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <DragOverlay>
            {activeCard ? (
              <div className="bg-white rounded-lg shadow-2xl p-4 w-80 border-2 border-blue-400 rotate-3">
                <h3 className="font-semibold text-gray-800">{activeCard.title}</h3>
                {activeCard.notes && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{activeCard.notes}</p>
                )}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* AI Prompt Modal */}
      <AnimatePresence>
        {(aiPrompt || isGenerating) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => !isGenerating && setAiPrompt(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-2xl p-6 max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {isGenerating ? 'Generating AI Prompt...' : 'AI Generated Prompt'}
              </h2>
              {isGenerating ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4 max-h-96 overflow-y-auto">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                      {aiPrompt}
                    </pre>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => aiPrompt && copyToClipboard(aiPrompt)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Copy to Clipboard
                    </button>
                    <button
                      onClick={() => setAiPrompt(null)}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors font-medium"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
