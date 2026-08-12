import { ChesswarId, TeamName } from "../common/data-types/base.ts";
import { BriefingName } from "../common/data-types/facility.ts";
import { newBoard, newChess960Configuration } from "./chess.ts";
import { ServerPlayer, ServerState } from "./CWServerState.ts";

function newState(): ServerState {
	const positions = newChess960Configuration();
	return {
		count: 0,
		victory: null,
		realBoard: newBoard(positions),
		allPlayers: new Map<ChesswarId, ServerPlayer>(),
		[TeamName.BLUE]: {
			playerMap: new Map<ChesswarId, ServerPlayer>(),
			teamBoard: newBoard(positions),
			briefings: {
				[BriefingName.ONE]: null,
				[BriefingName.TWO]: null,
				[BriefingName.THREE]: null
			},
			enemyBriefings: {
				[BriefingName.ONE]: null,
				[BriefingName.TWO]: null,
				[BriefingName.THREE]: null
			}
		},
		[TeamName.RED]: {
			playerMap: new Map<ChesswarId, ServerPlayer>(),
			teamBoard: newBoard(positions),
			briefings: {
				[BriefingName.ONE]: null,
				[BriefingName.TWO]: null,
				[BriefingName.THREE]: null
			},
			enemyBriefings: {
				[BriefingName.ONE]: null,
				[BriefingName.TWO]: null,
				[BriefingName.THREE]: null
			}
		},
		stats: {
			tickMs: 0
		},
		newGameCounter: Infinity
	};
}

export function resetState(): void {
	state = newState();
}

export function getState(): ServerState {
	return state;
}

let state = newState();
