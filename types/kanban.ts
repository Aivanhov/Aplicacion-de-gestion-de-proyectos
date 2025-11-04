export interface Card {
  id: string;
  title: string;
  notes: string;
  columnId: string;
  order: number;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export interface KanbanData {
  columns: Column[];
  cards: Card[];
}
