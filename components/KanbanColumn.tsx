'use client';

import { Column, Card } from '@/types/kanban';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanCard from './KanbanCard';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

interface KanbanColumnProps {
  column: Column;
  cards: Card[];
  onAddCard: (columnId: string, title: string) => void;
  onUpdateCard: (id: string, updates: Partial<Card>) => void;
  onDeleteCard: (id: string) => void;
  onDeleteColumn: (id: string) => void;
  onGeneratePrompt: (card: Card) => void;
  canDelete: boolean;
}

export default function KanbanColumn({
  column,
  cards,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onDeleteColumn,
  onGeneratePrompt,
  canDelete,
}: KanbanColumnProps) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const sortedCards = [...cards].sort((a, b) => a.order - b.order);

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(column.id, newCardTitle);
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  return (
    <div className="flex-shrink-0 w-80">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gray-100 rounded-lg p-4 h-full flex flex-col ${
          isOver ? 'ring-2 ring-blue-400 bg-blue-50' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800 text-lg">{column.title}</h2>
          <div className="flex items-center gap-2">
            <span className="bg-gray-300 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full">
              {cards.length}
            </span>
            {canDelete && (
              <button
                onClick={() => onDeleteColumn(column.id)}
                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Delete column"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div ref={setNodeRef} className="flex-1 overflow-y-auto mb-3 space-y-0">
          <SortableContext items={sortedCards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {sortedCards.map((card) => (
              <KanbanCard
                key={card.id}
                card={card}
                onUpdate={onUpdateCard}
                onDelete={onDeleteCard}
                onGeneratePrompt={onGeneratePrompt}
              />
            ))}
          </SortableContext>
        </div>

        {isAddingCard ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-2"
          >
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCard()}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter card title..."
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddCard}
                className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                Add Card
              </button>
              <button
                onClick={() => {
                  setIsAddingCard(false);
                  setNewCardTitle('');
                }}
                className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors text-sm"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-md transition-colors border border-gray-300 font-medium"
          >
            <Plus size={18} />
            Add Card
          </button>
        )}
      </motion.div>
    </div>
  );
}
