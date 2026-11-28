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
	[TeamName.BLUE]: TeamInfo;
	[TeamName.RED]: TeamInfo;
}

export class CWServerState {
	private victory: Optional<Victory>;
	private newGameCounter: number;
	private stats: ServerStats;
	private allPlayers: Map<ChesswarId, ServerPlayer>;

	constructor() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.stats = {
			tickMs: 0
		};
		this.allPlayers = new Map();
	}

	reset() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.allPlayers.clear();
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

	getAllPlayers(): ServerPlayer[] {
		return Array.from(this.allPlayers.values());
	}

	getAllPlayerIds(): ChesswarId[] {
		return Array.from(this.allPlayers.keys());
	}

	getOnePlayer(id: ChesswarId): ServerPlayer {
		const player = this.allPlayers.get(id);
		if (player === undefined) {
			throw "Could not find player with id: " + id;
		} else {
			return player;
		}
	}

	addPlayer(newPlayer: ServerPlayer) {
		this.allPlayers.set(newPlayer.id, newPlayer);
	}

	removePlayer(id: ChesswarId) {
		this.allPlayers.delete(id);
	}
}
