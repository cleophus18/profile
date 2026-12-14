import { useEffect, useRef, useState } from "react";
import SpaceBackground from "./SpaceBackground";
import { getComputerMove, getWinningLine } from "./ticTacToe";
import type { Board, Difficulty, Mark } from "./ticTacToe";
import "./TicTacToePage.css";

const difficulties: { value: Difficulty; label: string; detail: string }[] = [
  { value: "easy", label: "Easy", detail: "A casual game" },
  { value: "medium", label: "Medium", detail: "A little strategy" },
  { value: "hard", label: "Hard", detail: "A serious challenge" },
  { value: "impossible", label: "Impossible", detail: "The perfect opponent" },
];

const emptyBoard: Board = Array.from({ length: 9 }, () => null);

export default function TicTacToePage() {
  const [board, setBoard] = useState<Board>(() => [...emptyBoard]);
  const [nextTurn, setNextTurn] = useState<Mark>("X");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const roundRecorded = useRef(false);
  const winningLine = getWinningLine(board);
  const winner = winningLine ? board[winningLine[0]] : null;
  const isDraw = !winner && board.every((square) => square !== null);
  const gameIsOver = Boolean(winner || isDraw);

  useEffect(() => {
    document.title = "Tic-Tac-Toe | CleophusProfile";
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!/^[1-9]$/.test(event.key) || gameIsOver || nextTurn !== "X") return;
      const index = Number(event.key) - 1;
      if (board[index] === null) {
        event.preventDefault();
        handleCellClick(index);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    if (nextTurn !== "O" || gameIsOver) return;

    const timer = window.setTimeout(() => {
      const move = getComputerMove(board, difficulty);
      if (move === null) return;

      if (board[move] !== null) return;
      const nextBoard = [...board];
      nextBoard[move] = "O";
      setBoard(nextBoard);
      const computerWinningLine = getWinningLine(nextBoard);
      if (computerWinningLine) {
        recordRound("O");
      } else if (nextBoard.every((square) => square !== null)) {
        recordRound();
      }
      setNextTurn("X");
    }, 420);

    return () => window.clearTimeout(timer);
  }, [board, difficulty, gameIsOver, nextTurn]);

  function recordRound(roundWinner?: Mark) {
    if (roundRecorded.current) return;
    roundRecorded.current = true;
    if (roundWinner) {
      setScores((current) => ({
        ...current,
        [roundWinner]: current[roundWinner] + 1,
      }));
    } else {
      setScores((current) => ({ ...current, draws: current.draws + 1 }));
    }
  }

  function handleCellClick(index: number) {
    if (nextTurn !== "X" || board[index] !== null || gameIsOver) return;
    const nextBoard = [...board];
    nextBoard[index] = "X";
    setBoard(nextBoard);
    const humanWinningLine = getWinningLine(nextBoard);
    if (humanWinningLine) {
      recordRound("X");
    } else if (nextBoard.every((square) => square !== null)) {
      recordRound();
    }
    setNextTurn("O");
  }

  const startNewGame = () => {
    setBoard([...emptyBoard]);
    setNextTurn("X");
    roundRecorded.current = false;
  };

  const resetMatch = () => {
    setScores({ X: 0, O: 0, draws: 0 });
    startNewGame();
  };

  const status = winner
    ? winner === "X"
      ? "You win!"
      : "Computer wins this round."
    : isDraw
      ? "It’s a draw."
      : nextTurn === "X"
        ? "Your turn — you’re X."
        : "Computer is thinking…";

  return (
    <>
      <SpaceBackground />
      <div className="tic-page">
        <header className="tic-header">
          <a className="brand" href="/">
            CleophusProfile<span>.</span>
          </a>
          <a className="tic-back" href="/#projects">
            Back to portfolio
          </a>
        </header>

        <main className="tic-main">
          <div className="tic-intro">
            <p className="kicker">A little browser game</p>
            <h1>
              Tic-Tac-Toe<span>.</span>
            </h1>
            <p>
              Three in a row. Pick a level, make your move, and see if you can
              outsmart the computer.
            </p>
          </div>

          <section className="tic-game" aria-label="Tic-Tac-Toe game">
            <div className="tic-controls">
              <div>
                <h2>Choose your challenge</h2>
                <p>You play X. The computer plays O.</p>
              </div>
              <div className="tic-difficulties" aria-label="Difficulty">
                {difficulties.map((level) => (
                  <button
                    className={`tic-difficulty${difficulty === level.value ? " active" : ""}`}
                    key={level.value}
                    type="button"
                    aria-pressed={difficulty === level.value}
                    onClick={() => setDifficulty(level.value)}
                  >
                    <span>{level.label}</span>
                    <small>{level.detail}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="tic-board-area">
              <div className="tic-scoreboard" aria-label="Match score">
                <div>
                  <span>You · X</span>
                  <strong>{scores.X}</strong>
                </div>
                <div>
                  <span>Draws</span>
                  <strong>{scores.draws}</strong>
                </div>
                <div>
                  <span>Computer · O</span>
                  <strong>{scores.O}</strong>
                </div>
              </div>
              <div className="tic-status" role="status" aria-live="polite">
                <span className={`tic-turn${winner ? ` winner-${winner.toLowerCase()}` : ""}`}>
                  {winner ?? (isDraw ? "–" : nextTurn)}
                </span>
                <span>{status}</span>
              </div>
              <div className="tic-board" role="group" aria-label="Game board">
                {board.map((square, index) => (
                  <button
                    className={[
                      "tic-cell",
                      square ? `mark-${square.toLowerCase()}` : "",
                      winningLine?.includes(index) ? "winning-cell" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    key={index}
                    type="button"
                    aria-label={`Square ${index + 1}${square ? `: ${square}` : ", empty"}${square === null ? ` (keyboard ${index + 1})` : ""}`}
                    disabled={square !== null || nextTurn !== "X" || gameIsOver}
                    onClick={() => handleCellClick(index)}
                  >
                    {square}
                  </button>
                ))}
              </div>
              <div className="tic-game-actions">
                <button
                  className="tic-new-game"
                  type="button"
                  onClick={startNewGame}
                >
                  {gameIsOver ? "Play again" : "New game"}
                </button>
                <button
                  className="tic-reset-match"
                  type="button"
                  onClick={resetMatch}
                >
                  Reset match
                </button>
              </div>
            </div>
          </section>
          <p className="tic-footnote">
            Play is local to your browser — no account or sign-up needed.
          </p>
        </main>
      </div>
    </>
  );
}
