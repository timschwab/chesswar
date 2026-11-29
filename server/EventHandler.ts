import { PlayerAction, PlayerRole, TeamName } from "../common/data-types/base.ts";
import { CarryLoadType } from "../common/data-types/carryLoad.ts";
import { ClientMessageWithId } from "../common/message-types/ClientMessage.ts";
import { ServerMessageTypes } from "../common/message-types/ServerMessage.ts";
import { randomChoose } from "../common/random.ts";
import { ZeroCircle, ZeroVector } from "../common/shapes/Zero.ts";
import { CWServerState, ServerPlayer } from "./CWServerState.ts";
import { MessageHandler } from "./MessageHandler.ts";
import { SocketManager } from "./SocketManager.ts";
import { spawnPlayer } from "./spawn.ts";

export class EventHandler {
	private readonly socketManager: SocketManager;
	private readonly state: CWServerState;
	private readonly messageHandler: MessageHandler;

	constructor(socketManager: SocketManager, state: CWServerState) {
		this.socketManager = socketManager;
		this.state = state;
		this.messageHandler = new MessageHandler(this.socketManager, this.state);
	}

	addPlayer(id: string): void {
		const team = this.newPlayerTeam();
		const newPlayer: ServerPlayer = {
			id,
			team,
			role: PlayerRole.SOLDIER,
			actionOption: PlayerAction.NONE,
			carrying: {
				type: CarryLoadType.EMPTY,
				load: null
			},
			movement: {
				left: false,
				right: false,
				up: false,
				down: false
			},
			physics: {
				speed: ZeroVector,
				mass: 0,
				position: ZeroCircle
			},
			deathCounter: 0
		};

		spawnPlayer(this.socketManager, newPlayer);

		this.state.addPlayer(newPlayer);

		this.socketManager.sendOne(id, {
			type: ServerMessageTypes.PLAYER_INIT,
			payload: {
				id: id
			}
		});
	}

	// Add them to the team with fewer players, or random team if the teams are equal
	private newPlayerTeam(): TeamName {
		const blueTeamSize = this.state.getTeamPlayerIds(TeamName.BLUE).length;
		const redTeamSize = this.state.getTeamPlayerIds(TeamName.RED).length;
		if (blueTeamSize > redTeamSize) {
			return TeamName.RED;
		} else if (blueTeamSize < redTeamSize) {
			return TeamName.BLUE;
		} else {
			// Equal numbers of blue and red players
			return randomChoose([TeamName.BLUE, TeamName.RED]);
		}
	}

	removePlayer(id: string): void {
		this.state.removePlayer(id);
	}

	receiveMessage(message: ClientMessageWithId): void {
		const player = this.state.getOnePlayer(message.id);
		this.messageHandler.handleMessage(player, message);
	}
}
