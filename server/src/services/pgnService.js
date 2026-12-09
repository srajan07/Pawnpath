import { Chess } from "chess.js";

export function parsePgn(pgn) {
    const chess = new Chess();

    // Load and validate the supplied chess game.
    chess.loadPgn(pgn);

    // Extract game information.
    const headers = chess.getHeaders();

    // Get every move with additional details.
    const history = chess.history({ verbose: true });

    // Extract useful move information.
    const moves = history.map((move, index) => ({
        moveNumber: Math.floor(index / 2) + 1,
        color: move.color === "w" ? "White" : "Black",
        san: move.san,
        from: move.from,
        to: move.to,
        piece: move.piece,
        captured: move.captured ?? null,
        fenBefore: move.before
    }));

    return {
        players: {
            white: headers.White ?? "Unknown",
            black: headers.Black ?? "Unknown"
        },

        result: headers.Result ?? "*",
        date: headers.Date ?? "Unknown",
        event: headers.Event ?? "Unknown",

        moveCount: moves.length,
        fullMoveCount: Math.ceil(moves.length / 2),

        moves,

        finalFen: chess.fen()
    };
}