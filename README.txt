THERMOCHARGE | Numerical Analysis for Chemical Engineers

Open ThermoCharge.html in a modern browser. It includes the JavaScript, plots and animations and works offline. Presentation.html opens the same app directly in the guided six-stage presentation. Use Guided-demo.md for the speaking notes.

To reproduce the report, click Start here > Test 2 A. The general lab initially uses 3 A, so choose the 2 A trial first. On Temperature compare steps of 2, 1 and 0.5 minutes. On Heat integral compare 6, 12 and 24 intervals. The 2 A run should end at 30.56 degrees Celsius and release 4726.21 J to the room. The model assumes constant current and illustrative parameters.

Source files
- index.html contains the interface and animation controls.
- model.js contains phone, solve, integrate and heatArea.
- lessons.js implements the graphical slope and area walkthroughs.
- demo.js controls the guided presentation.
- test.js checks numerical results. playback-test.js exercises the UI logic using simulated elements.
- report-data.js regenerates report-data.json from model.js.

For local hosting, extract the source ZIP and run python -m http.server 8000 --bind 127.0.0.1 in that folder with Python installed. Visit http://127.0.0.1:8000/ and use Ctrl+C to stop the server. For public static hosting use the contents of the separate website ZIP with index.html at the site root. No build or package installation is needed for the website.

Optional developer checks with Node.js installed, from the extracted source folder
node test.js
node playback-test.js
node report-data.js

The standalone HTML is a snapshot. If editing the source, keep index.html alongside the three JavaScript files and regenerate the standalone copy after changes.
