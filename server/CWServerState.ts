import { Optional } from "../common/data-structures/Optional.ts";
import { ChesswarId, MovementState, PlayerAction, PlayerRole, TeamName, Victory } from "../common/data-types/base.ts";
import { CarryLoad } from "../common/data-types/carryLoad.ts";
import { ChessBoard, ChessMove } from "../common/data-types/chess.ts";
import { BriefingBundle, BriefingName } from "../common/data-types/facility.ts";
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
	teamBoard: ChessBoard;
}

export interface ServerState {
	realBoard: ChessBoard;
	[TeamName.BLUE]: TeamInfo;
	[TeamName.RED]: TeamInfo;
}

interface TeamInfoMigrated {
	teamPlayers: Map<ChesswarId, ServerPlayer>;
	briefings: BriefingBundle;
	enemyBriefings: BriefingBundle;
}

interface TeamState {
	[TeamName.BLUE]: TeamInfoMigrated;
	[TeamName.RED]: TeamInfoMigrated;
}

export class CWServerState {
	private victory: Optional<Victory>;
	private newGameCounter: number;
	private stats: ServerStats;
	private allPlayers: Map<ChesswarId, ServerPlayer>;
	private teams: TeamState;

	constructor() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.stats = {
			tickMs: 0
		};
		this.allPlayers = new Map();
		this.teams = {
			[TeamName.BLUE]: this.emptyTeamInfo(),
			[TeamName.RED]: this.emptyTeamInfo()
		};
	}

	reset() {
		this.victory = Optional.empty();
		this.newGameCounter = Infinity;
		this.allPlayers.clear();
		this.teams[TeamName.BLUE] = this.emptyTeamInfo();
		this.teams[TeamName.RED] = this.emptyTeamInfo();
	}

	private emptyTeamInfo(): TeamInfoMigrated {
		return {
			teamPlayers: new Map(),
			briefings: {
				[BriefingName.ONE]: Optional.empty(),
				[BriefingName.TWO]: Optional.empty(),
				[BriefingName.THREE]: Optional.empty()
			},
			enemyBriefings: {
				[BriefingName.ONE]: Optional.empty(),
				[BriefingName.TWO]: Optional.empty(),
				[BriefingName.THREE]: Optional.empty()
			}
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

	getAllPlayers(): ServerPlayer[] {
		return Array.from(this.allPlayers.values());
	}

	getAllPlayerIds(): ChesswarId[] {
		return Array.from(this.allPlayers.keys());
	}

	getTeamPlayerIds(team: TeamName): ChesswarId[] {
		return Array.from(this.teams[team].teamPlayers.keys());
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
		this.teams[newPlayer.team].teamPlayers.set(newPlayer.id, newPlayer);
	}

	removePlayer(id: ChesswarId) {
		const player = this.getOnePlayer(id);

		this.allPlayers.delete(id);
		this.teams[player.team].teamPlayers.delete(player.id);
	}

	getTeamBriefings(team: TeamName) {
		return {
			briefings: this.teams[team].briefings,
			enemyBriefings: this.teams[team].enemyBriefings
		};
	}

	setTeamBriefing(team: TeamName, briefing: BriefingName, move: ChessMove) {
		this.teams[team].briefings[briefing] = Optional.of(move);
	}

	setTeamEnemyBriefings(team: TeamName, enemyBriefings: BriefingBundle) {
		this.teams[team].enemyBriefings = enemyBriefings;
	}
}
