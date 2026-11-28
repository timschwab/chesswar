import { PlayerAction, PlayerRole, TeamName } from "../common/data-types/base.ts";
import { CarryLoadType } from "../common/data-types/carryLoad.ts";
import { ClientMessageWithId } from "../common/message-types/client.ts";
import { ServerMessageTypes } from "../common/message-types/server.ts";
import { randomChoose } from "../common/random.ts";
import { ZeroCircle, ZeroVector } from "../common/shapes/Zero.ts";
import { CWServerState, ServerPlayer } from "./CWServerState.ts";
import { MessageHandler } from "./MessageHandler.ts";
import { SocketManager } from "./SocketManager.ts";
import { spawnPlayer } from "./spawn.ts";
import { getState } from "./state.ts";

export class EventHandler {
	private readonly socketManager: SocketManager;
	private readonly messageHandler: MessageHandler;
	private readonly state: CWServerState;

	constructor(socketManager: SocketManager, state: CWServerState) {
		this.socketManager = socketManager;
		this.messageHandler = new MessageHandler(this.socketManager);
		this.state = state;
	}

	addPlayer(id: string): void {
		const state = getState();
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
		state[team].playerMap.set(id, newPlayer);

		this.socketManager.sendOne(id, {
			type: ServerMessageTypes.PLAYER_INIT,
			payload: {
				id: id
			}
		});
	}

	// Add them to the team with fewer players, or random team if the teams are equal
	private newPlayerTeam(): TeamName {
		const state = getState();
		if (state[TeamName.BLUE].playerMap.size > state[TeamName.RED].playerMap.size) {
			return TeamName.RED;
		} else if (state[TeamName.BLUE].playerMap.size < state[TeamName.RED].playerMap.size) {
			return TeamName.BLUE;
		} else {
			// Equal numbers of blue and red
			return randomChoose([TeamName.BLUE, TeamName.RED]);
		}
	}

	removePlayer(id: string): void {
		const state = getState();
		const player = this.state.getOnePlayer(id);
		this.state.removePlayer(id);
		state[player.team].playerMap.delete(id);
	}

	receiveMessage(message: ClientMessageWithId): void {
		const player = this.state.getOnePlayer(message.id);
		this.messageHandler.handleMessage(player, message);
	}
}
