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


/**
   * Hydrates state on app launch or resume from background.
   * Recalculates elapsed time dynamically from start_time to prevent drift.
   */

	initializeStore: async () => {
		const tasks = await db.getAllAsync<Task> (
			' SELECT * FROM tasks WHERE is_archived = 0 ORDER by sort_order ASC'
		);
		const activeEntry = await db.getFirstAsync<TimeEntry>(
			'SELECT * FROM time_entries WHERE end_time is NULL LIMIT 1'
		);
		
		const elapsedSeconds = activeEntry ? Math.floor((Date.now() - activeEntry.startTime) / 1000)
		: 0;

		set({ tasks, activeEntry, elapsedSeconds});
	},


/**
   * Core ATracker interaction:
   * - If tapping the currently running task -> stops it.
   * - If tapping a different task -> stops current task and starts the new one.
   */

	toggleTask: async {taskId: string} => {
		const { activeEntry, stopActiveTimer } = get();
		const now = Date.now();

		//Case1
		if (activeEntry && activeEntry.taskId === taskId) {
			await stopActiveTimer();
			return;
		}

		// case 2
		const newEntry: TimeEntry = {
			id: uuidv4()
			taskId,
			startTime: now, 
			endtime: null, 
		};

	await db.withTransactionAsync(async () => {
		if (activeEntry) {
			await db.runAsync(
				'UPDATE time_entries SET end_time = ? WHERE id = ?' ,
				[now, activeEntry.id]
				);
			}
			await db.runAsync(
				'INSERT into time_entries (id, task_id, start_time, end_time) VALUES (?, ?, ?, ?)',
				[newEntry.id, newEntry.taskId, newEntry.startTime, null]
				);
	});



	};

})