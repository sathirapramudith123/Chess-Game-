document.addEventListener('DOMContentLoaded', () => {
    const chessboard = document.getElementById('chessboard');
    const turnIndicator = document.getElementById('turn-indicator');
    const gameStatus = document.getElementById('game-status');
    const resetBtn = document.getElementById('reset-btn');
    
    let board = [];
    let selectedPiece = null;
    let possibleMoves = [];
    let turn = 'white';
    let gameOver = false;
    let check = false;
    
    // Initialize the game
    function initGame() {
        board = createInitialBoard();
        selectedPiece = null;
        possibleMoves = [];
        turn = 'white';
        gameOver = false;
        check = false;
        turnIndicator.textContent = "White's Turn";
        gameStatus.textContent = "";
        renderBoard();
    }
    
    // Create initial board setup
    function createInitialBoard() {
        const board = Array(8).fill().map(() => Array(8).fill(null));
        
        // Set up pawns
        for (let i = 0; i < 8; i++) {
            board[1][i] = { type: 'pawn', color: 'black', hasMoved: false };
            board[6][i] = { type: 'pawn', color: 'white', hasMoved: false };
        }
        
        // Set up rooks
        board[0][0] = { type: 'rook', color: 'black', hasMoved: false };
        board[0][7] = { type: 'rook', color: 'black', hasMoved: false };
        board[7][0] = { type: 'rook', color: 'white', hasMoved: false };
        board[7][7] = { type: 'rook', color: 'white', hasMoved: false };
        
        // Set up knights
        board[0][1] = { type: 'knight', color: 'black' };
        board[0][6] = { type: 'knight', color: 'black' };
        board[7][1] = { type: 'knight', color: 'white' };
        board[7][6] = { type: 'knight', color: 'white' };
        
        // Set up bishops
        board[0][2] = { type: 'bishop', color: 'black' };
        board[0][5] = { type: 'bishop', color: 'black' };
        board[7][2] = { type: 'bishop', color: 'white' };
        board[7][5] = { type: 'bishop', color: 'white' };
        
        // Set up queens
        board[0][3] = { type: 'queen', color: 'black' };
        board[7][3] = { type: 'queen', color: 'white' };
        
        // Set up kings
        board[0][4] = { type: 'king', color: 'black', hasMoved: false };
        board[7][4] = { type: 'king', color: 'white', hasMoved: false };
        
        return board;
    }
    
    // Render the board
    function renderBoard() {
        chessboard.innerHTML = '';
        
        // Highlight squares if king is in check
        const kingPos = findKing(turn);
        if (kingPos && isSquareUnderAttack(kingPos.row, kingPos.col, turn)) {
            check = true;
            gameStatus.textContent = `${turn.charAt(0).toUpperCase() + turn.slice(1)} is in check!`;
        } else {
            check = false;
        }
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                // Highlight selected square and possible moves
                if (selectedPiece && selectedPiece.row === row && selectedPiece.col === col) {
                    square.classList.add('highlight');
                }
                
                // Highlight king if in check
                if (check && board[row][col] && board[row][col].type === 'king' && board[row][col].color === turn) {
                    square.classList.add('check');
                }
                
                // Add possible move indicators
                const isPossibleMove = possibleMoves.some(move => move.row === row && move.col === col);
                if (isPossibleMove) {
                    const moveIndicator = document.createElement('div');
                    moveIndicator.className = 'possible-move';
                    square.appendChild(moveIndicator);
                }
                
                // Add piece if exists
                if (board[row][col]) {
                    const piece = document.createElement('div');
                    piece.className = `piece ${board[row][col].color}`;
                    piece.dataset.row = row;
                    piece.dataset.col = col;
                    
                    // Set piece image based on type and color
                    piece.style.backgroundImage = `url('pieces/${board[row][col].color}_${board[row][col].type}.png')`;
                    
                    // Add drag events
                    piece.draggable = true;
                    piece.addEventListener('dragstart', handleDragStart);
                    piece.addEventListener('dragend', handleDragEnd);
                    
                    square.appendChild(piece);
                }
                
                // Add click event to squares
                square.addEventListener('click', () => handleSquareClick(row, col));
                square.addEventListener('dragover', handleDragOver);
                square.addEventListener('drop', handleDrop);
                
                chessboard.appendChild(square);
            }
        }
    }
    
    // Handle square click
    function handleSquareClick(row, col) {
        if (gameOver) return;
        
        const piece = board[row][col];
        
        // If no piece is selected and clicked square has a piece of current turn's color
        if (!selectedPiece && piece && piece.color === turn) {
            selectedPiece = { row, col };
            possibleMoves = getPossibleMoves(row, col);
            renderBoard();
        } 
        // If a piece is already selected
        else if (selectedPiece) {
            // If clicked on another piece of the same color, select that piece instead
            if (piece && piece.color === turn) {
                selectedPiece = { row, col };
                possibleMoves = getPossibleMoves(row, col);
                renderBoard();
            } 
            // If clicked on a possible move square, move the piece
            else if (possibleMoves.some(move => move.row === row && move.col === col)) {
                movePiece(selectedPiece.row, selectedPiece.col, row, col);
                selectedPiece = null;
                possibleMoves = [];
                switchTurn();
                renderBoard();
                checkGameStatus();
            } 
            // Otherwise, deselect
            else {
                selectedPiece = null;
                possibleMoves = [];
                renderBoard();
            }
        }
    }
    
    // Get all possible moves for a piece
    function getPossibleMoves(row, col) {
        const piece = board[row][col];
        if (!piece) return [];
        
        const moves = [];
        
        switch (piece.type) {
            case 'pawn':
                const direction = piece.color === 'white' ? -1 : 1;
                
                // Move forward
                if (isValidSquare(row + direction, col) && !board[row + direction][col]) {
                    moves.push({ row: row + direction, col });
                    
                    // Double move from starting position
                    if ((piece.color === 'white' && row === 6) || (piece.color === 'black' && row === 1)) {
                        if (!board[row + 2 * direction][col]) {
                            moves.push({ row: row + 2 * direction, col });
                        }
                    }
                }
                
                // Capture diagonally
                for (const dc of [-1, 1]) {
                    const newCol = col + dc;
                    if (isValidSquare(row + direction, newCol) && 
                        board[row + direction][newCol] && 
                        board[row + direction][newCol].color !== piece.color) {
                        moves.push({ row: row + direction, col: newCol });
                    }
                }
                break;
                
            case 'rook':
                addStraightMoves(row, col, piece.color, moves);
                break;
                
            case 'knight':
                const knightMoves = [
                    { dr: 2, dc: 1 }, { dr: 2, dc: -1 },
                    { dr: -2, dc: 1 }, { dr: -2, dc: -1 },
                    { dr: 1, dc: 2 }, { dr: 1, dc: -2 },
                    { dr: -1, dc: 2 }, { dr: -1, dc: -2 }
                ];
                
                for (const move of knightMoves) {
                    const newRow = row + move.dr;
                    const newCol = col + move.dc;
                    
                    if (isValidSquare(newRow, newCol) {
                        if (!board[newRow][newCol] || board[newRow][newCol].color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
                break;
                
            case 'bishop':
                addDiagonalMoves(row, col, piece.color, moves);
                break;
                
            case 'queen':
                addStraightMoves(row, col, piece.color, moves);
                addDiagonalMoves(row, col, piece.color, moves);
                break;
                
            case 'king':
                const kingMoves = [
                    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
                    { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
                    { dr: 1, dc: -1 }, { dr: 1, dc: 0 }, { dr: 1, dc: 1 }
                ];
                
                for (const move of kingMoves) {
                    const newRow = row + move.dr;
                    const newCol = col + move.dc;
                    
                    if (isValidSquare(newRow, newCol)) {
                        if (!board[newRow][newCol] || board[newRow][newCol].color !== piece.color) {
                            // Check if the square is under attack
                            if (!isSquareUnderAttack(newRow, newCol, piece.color)) {
                                moves.push({ row: newRow, col: newCol });
                            }
                        }
                    }
                }
                
                // Castling
                if (!piece.hasMoved && !check) {
                    // Kingside
                    if (board[row][7] && board[row][7].type === 'rook' && !board[row][7].hasMoved) {
                        let canCastle = true;
                        for (let c = col + 1; c < 7; c++) {
                            if (board[row][c] || isSquareUnderAttack(row, c, piece.color)) {
                                canCastle = false;
                                break;
                            }
                        }
                        if (canCastle) {
                            moves.push({ row, col: col + 2, isCastle: true, rookCol: 7, newRookCol: col + 1 });
                        }
                    }
                    
                    // Queenside
                    if (board[row][0] && board[row][0].type === 'rook' && !board[row][0].hasMoved) {
                        let canCastle = true;
                        for (let c = col - 1; c > 0; c--) {
                            if (board[row][c] || isSquareUnderAttack(row, c, piece.color)) {
                                canCastle = false;
                                break;
                            }
                        }
                        if (canCastle) {
                            moves.push({ row, col: col - 2, isCastle: true, rookCol: 0, newRookCol: col - 1 });
                        }
                    }
                }
                break;
        }
        
        // Filter out moves that would leave king in check
        return moves.filter(move => {
            // Simulate the move
            const originalPiece = board[move.row][move.col];
            board[move.row][move.col] = board[row][col];
            board[row][col] = null;
            
            // Check if king is in check after move
            const kingPos = findKing(piece.color);
            const inCheck = kingPos && isSquareUnderAttack(kingPos.row, kingPos.col, piece.color);
            
            // Undo the move
            board[row][col] = board[move.row][move.col];
            board[move.row][move.col] = originalPiece;
            
            return !inCheck;
        });
    }
    
    // Add straight moves (for rook and queen)
    function addStraightMoves(row, col, color, moves) {
        const directions = [
            { dr: -1, dc: 0 }, // up
            { dr: 1, dc: 0 },  // down
            { dr: 0, dc: -1 }, // left
            { dr: 0, dc: 1 }   // right
        ];
        
        for (const dir of directions) {
            let r = row + dir.dr;
            let c = col + dir.dc;
            
            while (isValidSquare(r, c)) {
                if (!board[r][c]) {
                    moves.push({ row: r, col: c });
                } else {
                    if (board[r][c].color !== color) {
                        moves.push({ row: r, col: c }); // capture
                    }
                    break;
                }
                
                r += dir.dr;
                c += dir.dc;
            }
        }
    }
    
    // Add diagonal moves (for bishop and queen)
    function addDiagonalMoves(row, col, color, moves) {
        const directions = [
            { dr: -1, dc: -1 }, // up-left
            { dr: -1, dc: 1 },  // up-right
            { dr: 1, dc: -1 },  // down-left
            { dr: 1, dc: 1 }   // down-right
        ];
        
        for (const dir of directions) {
            let r = row + dir.dr;
            let c = col + dir.dc;
            
            while (isValidSquare(r, c)) {
                if (!board[r][c]) {
                    moves.push({ row: r, col: c });
                } else {
                    if (board[r][c].color !== color) {
                        moves.push({ row: r, col: c }); // capture
                    }
                    break;
                }
                
                r += dir.dr;
                c += dir.dc;
            }
        }
    }
    
    // Move a piece
    function movePiece(fromRow, fromCol, toRow, toCol) {
        const piece = board[fromRow][fromCol];
        
        // Handle castling
        const move = possibleMoves.find(m => m.row === toRow && m.col === toCol);
        if (move && move.isCastle) {
            // Move the rook
            board[toRow][move.newRookCol] = board[toRow][move.rookCol];
            board[toRow][move.rookCol] = null;
            board[toRow][move.newRookCol].hasMoved = true;
        }
        
        // Handle pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            piece.type = 'queen'; // Always promote to queen for simplicity
        }
        
        // Move the piece
        board[toRow][toCol] = piece;
        board[fromRow][fromCol] = null;
        piece.hasMoved = true;
    }
    
    // Switch turn
    function switchTurn() {
        turn = turn === 'white' ? 'black' : 'white';
        turnIndicator.textContent = `${turn.charAt(0).toUpperCase() + turn.slice(1)}'s Turn`;
    }
    
    // Check game status (checkmate/stalemate)
    function checkGameStatus() {
        const currentColor = turn === 'white' ? 'black' : 'white'; // Just switched turn
        
        // Check if current player has any legal moves
        let hasLegalMoves = false;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.color === currentColor) {
                    const moves = getPossibleMoves(row, col);
                    if (moves.length > 0) {
                        hasLegalMoves = true;
                        break;
                    }
                }
            }
            if (hasLegalMoves) break;
        }
        
        const kingPos = findKing(currentColor);
        const inCheck = kingPos && isSquareUnderAttack(kingPos.row, kingPos.col, currentColor);
        
        if (!hasLegalMoves) {
            if (inCheck) {
                gameOver = true;
                gameStatus.textContent = `Checkmate! ${turn.charAt(0).toUpperCase() + turn.slice(1)} wins!`;
            } else {
                gameOver = true;
                gameStatus.textContent = "Stalemate! It's a draw!";
            }
        }
    }
    
    // Find king position
    function findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }
    
    // Check if a square is under attack
    function isSquareUnderAttack(row, col, color) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece && piece.color !== color) {
                    const moves = getPseudoLegalMoves(r, c);
                    if (moves.some(move => move.row === row && move.col === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    // Get pseudo-legal moves (without checking if king would be in check)
    function getPseudoLegalMoves(row, col) {
        const piece = board[row][col];
        if (!piece) return [];
        
        const moves = [];
        
        switch (piece.type) {
            case 'pawn':
                const direction = piece.color === 'white' ? -1 : 1;
                
                // Move forward
                if (isValidSquare(row + direction, col) && !board[row + direction][col]) {
                    moves.push({ row: row + direction, col });
                    
                    // Double move from starting position
                    if ((piece.color === 'white' && row === 6) || (piece.color === 'black' && row === 1)) {
                        if (!board[row + 2 * direction][col]) {
                            moves.push({ row: row + 2 * direction, col });
                        }
                    }
                }
                
                // Capture diagonally
                for (const dc of [-1, 1]) {
                    const newCol = col + dc;
                    if (isValidSquare(row + direction, newCol) && 
                        board[row + direction][newCol] && 
                        board[row + direction][newCol].color !== piece.color) {
                        moves.push({ row: row + direction, col: newCol });
                    }
                }
                break;
                
            case 'rook':
                addStraightMoves(row, col, piece.color, moves);
                break;
                
            case 'knight':
                const knightMoves = [
                    { dr: 2, dc: 1 }, { dr: 2, dc: -1 },
                    { dr: -2, dc: 1 }, { dr: -2, dc: -1 },
                    { dr: 1, dc: 2 }, { dr: 1, dc: -2 },
                    { dr: -1, dc: 2 }, { dr: -1, dc: -2 }
                ];
                
                for (const move of knightMoves) {
                    const newRow = row + move.dr;
                    const newCol = col + move.dc;
                    
                    if (isValidSquare(newRow, newCol)) {
                        if (!board[newRow][newCol] || board[newRow][newCol].color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
                break;
                
            case 'bishop':
                addDiagonalMoves(row, col, piece.color, moves);
                break;
                
            case 'queen':
                addStraightMoves(row, col, piece.color, moves);
                addDiagonalMoves(row, col, piece.color, moves);
                break;
                
            case 'king':
                const kingMoves = [
                    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
                    { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
                    { dr: 1, dc: -1 }, { dr: 1, dc: 0 }, { dr: 1, dc: 1 }
                ];
                
                for (const move of kingMoves) {
                    const newRow = row + move.dr;
                    const newCol = col + move.dc;
                    
                    if (isValidSquare(newRow, newCol)) {
                        if (!board[newRow][newCol] || board[newRow][newCol].color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
                break;
        }
        
        return moves;
    }
    
    // Check if square is valid
    function isValidSquare(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    // Drag and drop functions
    function handleDragStart(e) {
        const piece = e.target;
        const row = parseInt(piece.dataset.row);
        const col = parseInt(piece.dataset.col);
        
        // Only allow dragging pieces of current turn's color
        if (board[row][col].color !== turn) {
            e.preventDefault();
            return;
        }
        
        selectedPiece = { row, col };
        possibleMoves = getPossibleMoves(row, col);
        piece.classList.add('dragging');
        
        // Set drag image to be transparent
        e.dataTransfer.setDragImage(document.createElement('div'), 0, 0);
        e.dataTransfer.setData('text/plain', `${row},${col}`);
        
        renderBoard();
    }
    
    function handleDragEnd(e) {
        e.target.classList.remove('dragging');
    }
    
    function handleDragOver(e) {
        e.preventDefault();
    }
    
    function handleDrop(e) {
        e.preventDefault();
        if (!selectedPiece || gameOver) return;
        
        const fromRow = selectedPiece.row;
        const fromCol = selectedPiece.col;
        const toRow = parseInt(e.target.dataset.row);
        const toCol = parseInt(e.target.dataset.col);
        
        // Check if move is valid
        if (possibleMoves.some(move => move.row === toRow && move.col === toCol)) {
            movePiece(fromRow, fromCol, toRow, toCol);
            selectedPiece = null;
            possibleMoves = [];
            switchTurn();
            renderBoard();
            checkGameStatus();
        }
    }
    
    // Reset button
    resetBtn.addEventListener('click', initGame);
    
    // Initialize the game
    initGame();
});