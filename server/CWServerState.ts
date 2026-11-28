import { Optional } from "../common/data-structures/Optional.ts";
import { ChesswarId, MovementState, PlayerAction, PlayerRole, TeamName, Victory } from "../common/data-types/base.ts";
import { CarryLoad } from "../common/data-types/carryLoad.ts";
import { ChessBoard } from "../common/data-types/chess.ts";
import { BriefingBundle } from "../common/data-types/facility.ts";
import { ServerStats } from "../common/data-types/server.ts";
import { gameEngine } from "../common/settings.ts";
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
	realBoard: ChessBoard;
	allPlayers: Map<ChesswarId, ServerPlayer>;
	[TeamName.BLUE]: TeamInfo;
	[TeamName.RED]: TeamInfo;
}

export class CWServerState {
	private victory: Optional<Victory>;
	private newGameCounter: number;
	private stats: ServerStats;

	constructor() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.stats = {
			tickMs: 0
		};
	}

	reset() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.stats = {
			tickMs: 0
		};
	}

	getVictory() {
		return this.victory;
	}

	setVictory(newVictory: Victory) {
		// Don't change victory once it has been set
		if (this.victory.isEmpty()) {
			this.victory = Optional.of(newVictory);
		}
	}

	getNewGameCounter() {
		return this.newGameCounter;
	}

	decrementNewGameCounter() {
		if (this.newGameCounter === Infinity) {
			this.newGameCounter = gameEngine.newGameTicks;
		}

		this.newGameCounter--;
	}

	getStats() {
		return this.stats;
	}

	setStats(newStats: ServerStats) {
		this.stats = newStats;
	}
}
