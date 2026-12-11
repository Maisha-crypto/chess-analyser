# Board Notes

Board Notes is a browser-based chess trainer for studying openings and learning from your own completed games. Replay a position, try a different move, and see how Stockfish responds. A sample game is included so you can start practicing immediately.

## Run locally

You need Git, Python 3, and a modern browser with WebAssembly support. The repository includes the chess engine and all app assets, so you can serve the files directly.

```sh
git clone https://github.com/Maisha-crypto/chess-analyser.git
cd chess-analyser
python -m http.server 8766 --bind 127.0.0.1 --directory dist
```

Keep the terminal open and visit [Board Notes on localhost](http://127.0.0.1:8766/). On Windows, you can use `py -3` in place of `python`. On macOS or Linux, use `python3` if needed. Press **Ctrl+C** in the terminal to stop the server.

## Try your first position

From the home page, select **Review a game**, then **Move 43 · Keep the queen safe** in the sample game. Play the white queen from **g5** to **g6**. Black’s rook captures it from **d6**, and the move feedback explains why the capture cost you your queen. Select **Retry position** to explore another move. **Get a hint** gives you a clue, and **Show move** draws the suggested move on the board.

## Study modes

| Home page option | What you can do |
| --- | --- |
| **Learn an opening** | Choose White or Black and follow a guided line. The opponent moves automatically, and each step explains the idea behind the move. Lessons cover the London System, Italian Game, Queen’s Gambit, Caro-Kann Defence, Sicilian Defence, Evans Gambit, King’s Gambit, and Albin Countergambit. |
| **Review a game** | Step through the moves or select a position Stockfish identified for practice. Switch the review side to study either player’s decisions. |
| **Practice a position** | Play against Stockfish from the current board. Each move gets written feedback, and you can revisit earlier feedback during the session. |
| **Import or open a game** | Choose a saved game, paste a finished game in PGN notation, upload a PGN file, or sync a Chess.com username. |

Click the knight in the header to return home. In Openings and Practice, enable **Read suggested moves aloud** to hear the guidance. The voice picker uses the English voices available in your browser. The app includes an offline recording fallback.

## Game imports and storage

Chess.com sync reads published, completed standard games from the player’s public archive. After you connect a username, the app checks for updates every 15 minutes while its tab is visible. If a recent game has yet to appear or the archive request fails, you can import its PGN directly.

The game library lives in your browser’s IndexedDB. The connected username and reader voice preference use local storage. Return with the same browser profile and local address to access your saved games. Clearing site data removes the local library.

## Source and third-party software

The application lives in [dist](dist/). To edit a lesson, see [openings.js](dist/openings.js). Move explanations are in [coach.js](dist/coach.js), and [engine.js](dist/engine.js) communicates with the bundled Stockfish WebAssembly engine.

The repository includes the license notices for [chess.js](dist/vendor/chess-js-LICENSE.txt) and [Stockfish](dist/vendor/Copying.txt).
