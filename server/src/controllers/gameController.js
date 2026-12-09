import { parsePgn } from "../services/pgnService.js";

export function previewGame(req, res) {
    const { pgn } = req.body ?? {};

    // Check whether PGN was provided.
    if (typeof pgn !== "string" || !pgn.trim()) {
        return res.status(400).json({
            status: "error",
            message: "Please provide a valid PGN string."
        });
    }

    try {
        const game = parsePgn(pgn);

        return res.status(200).json({
            status: "success",
            message: "Game parsed successfully.",
            data: game
        });

    } catch (error) {
        return res.status(400).json({
            status: "error",
            message: "Unable to parse this chess game.",
            details: error.message
        });
    }
}