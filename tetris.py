#!/usr/bin/env python3
"""Terminal-based Tetris game using curses."""

import curses
import random
import time

# Board dimensions
BOARD_WIDTH = 10
BOARD_HEIGHT = 20

# Tetromino shapes (rotations)
TETROMINOES = {
    'I': [
        [(0,1),(1,1),(2,1),(3,1)],
        [(2,0),(2,1),(2,2),(2,3)],
        [(0,2),(1,2),(2,2),(3,2)],
        [(1,0),(1,1),(1,2),(1,3)],
    ],
    'O': [
        [(1,0),(2,0),(1,1),(2,1)],
    ],
    'T': [
        [(0,1),(1,1),(2,1),(1,0)],
        [(1,0),(1,1),(1,2),(2,1)],
        [(0,1),(1,1),(2,1),(1,2)],
        [(1,0),(1,1),(1,2),(0,1)],
    ],
    'S': [
        [(0,1),(1,1),(1,0),(2,0)],
        [(1,0),(1,1),(2,1),(2,2)],
        [(0,2),(1,2),(1,1),(2,1)],
        [(0,0),(0,1),(1,1),(1,2)],
    ],
    'Z': [
        [(0,0),(1,0),(1,1),(2,1)],
        [(2,0),(2,1),(1,1),(1,2)],
        [(0,1),(1,1),(1,2),(2,2)],
        [(0,1),(0,2),(1,0),(1,1)],
    ],
    'J': [
        [(0,0),(0,1),(1,1),(2,1)],
        [(1,0),(2,0),(1,1),(1,2)],
        [(0,1),(1,1),(2,1),(2,2)],
        [(1,0),(1,1),(0,2),(1,2)],
    ],
    'L': [
        [(2,0),(0,1),(1,1),(2,1)],
        [(1,0),(1,1),(1,2),(2,2)],
        [(0,1),(1,1),(2,1),(0,2)],
        [(0,0),(1,0),(1,1),(1,2)],
    ],
}

PIECE_COLORS = {
    'I': 1,  # cyan
    'O': 2,  # yellow
    'T': 3,  # magenta
    'S': 4,  # green
    'Z': 5,  # red
    'J': 6,  # blue
    'L': 7,  # white (orange substitute)
}

# Score per lines cleared
SCORE_TABLE = {0: 0, 1: 100, 2: 300, 3: 500, 4: 800}


class Piece:
    def __init__(self, kind=None):
        self.kind = kind or random.choice(list(TETROMINOES.keys()))
        self.rotation = 0
        self.x = BOARD_WIDTH // 2 - 2
        self.y = 0

    def cells(self):
        shape = TETROMINOES[self.kind][self.rotation % len(TETROMINOES[self.kind])]
        return [(self.x + dx, self.y + dy) for dx, dy in shape]

    def color(self):
        return PIECE_COLORS[self.kind]


class TetrisGame:
    def __init__(self):
        self.board = [[0] * BOARD_WIDTH for _ in range(BOARD_HEIGHT)]
        self.board_colors = [[0] * BOARD_WIDTH for _ in range(BOARD_HEIGHT)]
        self.score = 0
        self.level = 1
        self.lines = 0
        self.current = Piece()
        self.next_piece = Piece()
        self.game_over = False
        self.last_fall = time.time()
        self.fall_interval = 0.5

    def fall_speed(self):
        return max(0.05, 0.5 - (self.level - 1) * 0.04)

    def valid(self, piece, dx=0, dy=0, dr=0):
        rot = (piece.rotation + dr) % len(TETROMINOES[piece.kind])
        shape = TETROMINOES[piece.kind][rot]
        for cx, cy in shape:
            nx = piece.x + dx + cx
            ny = piece.y + dy + cy
            if nx < 0 or nx >= BOARD_WIDTH or ny >= BOARD_HEIGHT:
                return False
            if ny >= 0 and self.board[ny][nx]:
                return False
        return True

    def lock_piece(self):
        for x, y in self.current.cells():
            if y < 0:
                self.game_over = True
                return
            self.board[y][x] = 1
            self.board_colors[y][x] = self.current.color()
        self.clear_lines()
        self.current = self.next_piece
        self.next_piece = Piece()
        if not self.valid(self.current):
            self.game_over = True

    def clear_lines(self):
        full = [i for i, row in enumerate(self.board) if all(row)]
        for i in full:
            del self.board[i]
            del self.board_colors[i]
            self.board.insert(0, [0] * BOARD_WIDTH)
            self.board_colors.insert(0, [0] * BOARD_WIDTH)
        n = len(full)
        self.lines += n
        self.score += SCORE_TABLE.get(n, 0) * self.level
        self.level = self.lines // 10 + 1

    def ghost_y(self):
        dy = 0
        while self.valid(self.current, dy=dy + 1):
            dy += 1
        return self.current.y + dy

    def move(self, dx=0, dy=0, dr=0):
        if self.valid(self.current, dx=dx, dy=dy, dr=dr):
            self.current.x += dx
            self.current.y += dy
            self.current.rotation += dr
            return True
        return False

    def hard_drop(self):
        while self.valid(self.current, dy=1):
            self.current.y += 1
        self.lock_piece()

    def update(self):
        now = time.time()
        if now - self.last_fall >= self.fall_speed():
            self.last_fall = now
            if not self.move(dy=1):
                self.lock_piece()


def draw(stdscr, game):
    stdscr.erase()
    h, w = stdscr.getmaxyx()

    board_x = (w - BOARD_WIDTH * 2 - 4) // 2
    board_y = (h - BOARD_HEIGHT - 2) // 2

    # Draw border
    for y in range(BOARD_HEIGHT + 2):
        try:
            stdscr.addstr(board_y + y, board_x, '|')
            stdscr.addstr(board_y + y, board_x + BOARD_WIDTH * 2 + 1, '|')
        except curses.error:
            pass
    try:
        stdscr.addstr(board_y, board_x, '+' + '-' * (BOARD_WIDTH * 2) + '+')
        stdscr.addstr(board_y + BOARD_HEIGHT + 1, board_x,
                      '+' + '-' * (BOARD_WIDTH * 2) + '+')
    except curses.error:
        pass

    # Ghost piece
    ghost_y = game.ghost_y()
    ghost_cells = set()
    for dx, dy in TETROMINOES[game.current.kind][
            game.current.rotation % len(TETROMINOES[game.current.kind])]:
        gx = game.current.x + dx
        gy = ghost_y + dy
        ghost_cells.add((gx, gy))

    # Draw board cells
    for y in range(BOARD_HEIGHT):
        for x in range(BOARD_WIDTH):
            sx = board_x + 1 + x * 2
            sy = board_y + 1 + y
            if game.board[y][x]:
                color = game.board_colors[y][x]
                try:
                    stdscr.addstr(sy, sx, '[]', curses.color_pair(color))
                except curses.error:
                    pass
            elif (x, y) in ghost_cells:
                try:
                    stdscr.addstr(sy, sx, '..', curses.color_pair(8))
                except curses.error:
                    pass
            else:
                try:
                    stdscr.addstr(sy, sx, '  ')
                except curses.error:
                    pass

    # Draw current piece
    for x, y in game.current.cells():
        if 0 <= y < BOARD_HEIGHT and 0 <= x < BOARD_WIDTH:
            sx = board_x + 1 + x * 2
            sy = board_y + 1 + y
            try:
                stdscr.addstr(sy, sx, '[]',
                               curses.color_pair(game.current.color()))
            except curses.error:
                pass

    # Info panel
    info_x = board_x + BOARD_WIDTH * 2 + 4
    try:
        stdscr.addstr(board_y + 1, info_x, 'TETRIS', curses.A_BOLD)
        stdscr.addstr(board_y + 3, info_x, f'Score: {game.score}')
        stdscr.addstr(board_y + 4, info_x, f'Level: {game.level}')
        stdscr.addstr(board_y + 5, info_x, f'Lines: {game.lines}')
        stdscr.addstr(board_y + 7, info_x, 'NEXT:', curses.A_BOLD)
    except curses.error:
        pass

    # Draw next piece preview
    shape = TETROMINOES[game.next_piece.kind][0]
    for dx, dy in shape:
        sx = info_x + dx * 2
        sy = board_y + 9 + dy
        try:
            stdscr.addstr(sy, sx, '[]',
                           curses.color_pair(game.next_piece.color()))
        except curses.error:
            pass

    # Controls
    try:
        stdscr.addstr(board_y + 14, info_x, 'Controls:', curses.A_BOLD)
        stdscr.addstr(board_y + 15, info_x, '← → : Move')
        stdscr.addstr(board_y + 16, info_x, '↑   : Rotate')
        stdscr.addstr(board_y + 17, info_x, '↓   : Soft drop')
        stdscr.addstr(board_y + 18, info_x, 'SPC : Hard drop')
        stdscr.addstr(board_y + 19, info_x, 'Q   : Quit')
    except curses.error:
        pass

    stdscr.refresh()


def setup_colors():
    curses.start_color()
    curses.use_default_colors()
    curses.init_pair(1, curses.COLOR_CYAN,    -1)   # I
    curses.init_pair(2, curses.COLOR_YELLOW,  -1)   # O
    curses.init_pair(3, curses.COLOR_MAGENTA, -1)   # T
    curses.init_pair(4, curses.COLOR_GREEN,   -1)   # S
    curses.init_pair(5, curses.COLOR_RED,     -1)   # Z
    curses.init_pair(6, curses.COLOR_BLUE,    -1)   # J
    curses.init_pair(7, curses.COLOR_WHITE,   -1)   # L
    curses.init_pair(8, curses.COLOR_WHITE,   -1)   # ghost (dim)


def game_over_screen(stdscr, game):
    h, w = stdscr.getmaxyx()
    msg = 'GAME OVER'
    score_msg = f'Final Score: {game.score}'
    restart_msg = 'Press R to restart or Q to quit'
    try:
        stdscr.addstr(h // 2 - 1, (w - len(msg)) // 2, msg,
                      curses.A_BOLD | curses.color_pair(5))
        stdscr.addstr(h // 2, (w - len(score_msg)) // 2, score_msg)
        stdscr.addstr(h // 2 + 1, (w - len(restart_msg)) // 2, restart_msg)
    except curses.error:
        pass
    stdscr.refresh()


def main(stdscr):
    curses.curs_set(0)
    stdscr.nodelay(True)
    stdscr.timeout(50)
    setup_colors()

    while True:
        game = TetrisGame()

        while not game.game_over:
            key = stdscr.getch()
            if key == ord('q') or key == ord('Q'):
                return
            elif key == curses.KEY_LEFT:
                game.move(dx=-1)
            elif key == curses.KEY_RIGHT:
                game.move(dx=1)
            elif key == curses.KEY_DOWN:
                if not game.move(dy=1):
                    game.lock_piece()
            elif key == curses.KEY_UP:
                game.move(dr=1)
            elif key == ord(' '):
                game.hard_drop()

            game.update()
            draw(stdscr, game)

        # Game over
        draw(stdscr, game)
        game_over_screen(stdscr, game)

        while True:
            key = stdscr.getch()
            if key == ord('q') or key == ord('Q'):
                return
            elif key == ord('r') or key == ord('R'):
                break


if __name__ == '__main__':
    curses.wrapper(main)
