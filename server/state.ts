import { TeamName } from "../common/data-types/base.ts";
import { newBoard, newChess960Configuration } from "./chess.ts";
import { ServerState } from "./CWServerState.ts";

function newState(): ServerState {
	const positions = newChess960Configuration();
	return {
		realBoard: newBoard(positions),
		[TeamName.BLUE]: {
			teamBoard: newBoard(positions)
		},
		[TeamName.RED]: {
			teamBoard: newBoard(positions)
		}
	};
}

export function resetState(): void {
	state = newState();
}

export function getState(): ServerState {
	return state;
}

let state = newState();
