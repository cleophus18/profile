export type Mark = "X" | "O";
export type Difficulty = "easy" | "medium" | "hard" | "impossible";
export type Board = (Mark | null)[];

const winningLines: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getWinningLine(board: Board): [number, number, number] | null {
  return (
    winningLines.find(
      ([first, second, third]) =>
        board[first] !== null &&
        board[first] === board[second] &&
        board[first] === board[third],
    ) ?? null
  );
}

function getImmediateMove(board: Board, mark: Mark): number | null {
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== null) continue;
    const nextBoard = [...board];
    nextBoard[index] = mark;
    const winningLine = getWinningLine(nextBoard);
    if (winningLine && nextBoard[winningLine[0]] === mark) return index;
  }
  return null;
}

function getMinimaxScore(board: Board, nextMark: Mark, depth: number): number {
  const winningLine = getWinningLine(board);
  if (winningLine) {
    return board[winningLine[0]] === "O" ? 10 - depth : depth - 10;
  }
  if (board.every((square) => square !== null)) return 0;

  const scores = board.flatMap((square, index) => {
    if (square !== null) return [];
    const nextBoard = [...board];
    nextBoard[index] = nextMark;
    return [
      getMinimaxScore(nextBoard, nextMark === "O" ? "X" : "O", depth + 1),
    ];
  });

  return nextMark === "O" ? Math.max(...scores) : Math.min(...scores);
}

function getBestMoves(board: Board): number[] {
  let bestScore = Number.NEGATIVE_INFINITY;
  const bestMoves: number[] = [];

  board.forEach((square, index) => {
    if (square !== null) return;
    const nextBoard = [...board];
    nextBoard[index] = "O";
    const score = getMinimaxScore(nextBoard, "X", 1);
    if (score > bestScore) {
      bestScore = score;
      bestMoves.length = 0;
      bestMoves.push(index);
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  });

  return bestMoves;
}

function chooseRandom(moves: number[]): number | null {
  if (moves.length === 0) return null;
  return moves[Math.floor(Math.random() * moves.length)];
}

function getMediumMove(board: Board): number | null {
  const winningMove = getImmediateMove(board, "O");
  if (winningMove !== null) return winningMove;

  const blockingMove = getImmediateMove(board, "X");
  if (blockingMove !== null) return blockingMove;

  if (board[4] === null) return 4;
  const openCorners = [0, 2, 6, 8].filter((index) => board[index] === null);
  if (openCorners.length > 0) return chooseRandom(openCorners);
  return chooseRandom(board.flatMap((square, index) => (square === null ? [index] : [])));
}

export function getComputerMove(
  board: Board,
  difficulty: Difficulty,
): number | null {
  const availableMoves = board.flatMap((square, index) =>
    square === null ? [index] : [],
  );
  if (availableMoves.length === 0) return null;

  if (difficulty === "easy") return chooseRandom(availableMoves);
  if (difficulty === "medium") return getMediumMove(board);

  const bestMoves = getBestMoves(board);
  if (
    difficulty === "hard" &&
    bestMoves.length < availableMoves.length &&
    Math.random() < 0.18
  ) {
    return chooseRandom(availableMoves.filter((move) => !bestMoves.includes(move)));
  }
  return chooseRandom(bestMoves);
}
