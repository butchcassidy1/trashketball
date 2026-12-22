# Trashketball

A classroom review game. Answer a question, earn its points, then shoot a paper ball at the trash can for more.

- **Play:** open `index.html` in a browser. There is nothing to install, and it also works from a folder on your computer with no internet.
- **Two screens:** extend your display, start a game, choose **Open board window**, and drag that window to the smart board. Your own screen then shows the answers.
- **Your data:** classes and questions stay in your browser. Use **Backup** to save them to a file.

## Rules built in
Questions are worth 1, 2 or 3. A wrong answer loses that many points (never below 0) and opens one steal; a wrong steal is free. A correct answer earns one shot worth 1, 2, 3 or 5, and a miss is free.

## Files
- `js/math.js`: math generators, matched to the 2022 Oklahoma grade 7 standards
- `js/trivia.js`: built-in trivia
- `js/game.js`: game rules
- `js/board.js`: what students see
- `js/app.js`: teacher screens
- `tests/run.js`: checks (`node tests/run.js`)
