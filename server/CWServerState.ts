import { ChesswarId, MovementState, PlayerAction, PlayerRole, TeamName, Victory } from "../common/data-types/base.ts";
import { CarryLoad } from "../common/data-types/carryLoad.ts";
import { ChessBoard } from "../common/data-types/chess.ts";
import { BriefingBundle } from "../common/data-types/facility.ts";
import { ServerStats } from "../common/data-types/server.ts";
import { Circle } from "../common/shapes/Circle.ts";
import { Vector } from "../common/shapes/Vector.ts";

interface ServerPlayerPhysics {
	mass: number;
	speed: Vector;
	position: Circle;
}

export interface ServerPlayer {
	id: ChesswarId;
	team: TeamName;
	role: PlayerRole;
	actionOption: PlayerAction;
	carrying: CarryLoad;
	movement: MovementState;
	physics: ServerPlayerPhysics;
	deathCounter: number;
}

interface TeamInfo {
	playerMap: Map<ChesswarId, ServerPlayer>;
	teamBoard: ChessBoard;
	briefings: BriefingBundle;
	enemyBriefings: BriefingBundle;
}

export interface ServerState {
	count: number;
	victory: Victory;
	realBoard: ChessBoard;
	allPlayers: Map<ChesswarId, ServerPlayer>;
	[TeamName.BLUE]: TeamInfo;
	[TeamName.RED]: TeamInfo;
	stats: ServerStats;
	newGameCounter: number;
}

export class CWServerState {
	//
}
