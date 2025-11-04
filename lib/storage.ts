import { KanbanData, Column, Card } from '@/types/kanban';

const STORAGE_KEY = 'kanban-data';

export const getKanbanData = (): KanbanData => {
  if (typeof window === 'undefined') {
    return getDefaultData();
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }

  return getDefaultData();
};

export const saveKanbanData = (data: KanbanData): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const getDefaultData = (): KanbanData => {
  return {
    columns: [
      { id: 'todo', title: 'TODO', order: 0 },
      { id: 'in-progress', title: 'In Progress', order: 1 },
      { id: 'completed', title: 'Completed', order: 2 },
    ],
    cards: [],
  };
};
