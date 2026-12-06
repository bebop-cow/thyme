import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Task, TimeEntry } from './types';
import { db } from './database'; // Your SQLite wrapper

interface TimerState {
	tasks: Task[];
	activeEntry: TimeEntry | null;
	elapsedSeconds: number;

	//Actions
	initializeStore: ()=> Promise<void>;
	toggleTask: (taskId: string) => Promise<void>;
	stopActiveTime: () => Promise<void>;
	tick: () => void;
}


export const useTimeStore = create<TimerState>((set, get)) => ({
	tasks: [],
	activeEntry: null;
	elapsedSeconds: 0,
})