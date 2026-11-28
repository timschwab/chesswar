import { Optional } from "../data-structures/Optional.ts";
import { ChessMove } from "./chess.ts";

export enum BriefingName {
	ONE,
	TWO,
	THREE
}

export interface BriefingBundle {
	[BriefingName.ONE]: Optional<ChessMove>;
	[BriefingName.TWO]: Optional<ChessMove>;
	[BriefingName.THREE]: Optional<ChessMove>;
}

export function briefingBundleMoveList(bundle: BriefingBundle): ChessMove[] {
	const moves = [];

	if (bundle[BriefingName.ONE].isPresent()) {
		moves.push(bundle[BriefingName.ONE].get());
	}
	if (bundle[BriefingName.TWO].isPresent()) {
		moves.push(bundle[BriefingName.TWO].get());
	}
	if (bundle[BriefingName.THREE].isPresent()) {
		moves.push(bundle[BriefingName.THREE].get());
	}

	return moves;
}
