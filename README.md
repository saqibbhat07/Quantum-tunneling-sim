# Quantum Tunneling Simulator

An interactive, browser-based solver for the 1D Time-Dependent Schrödinger Equation (TDSE) demonstrating quantum tunneling through a rectangular potential barrier.

**[Live Demo](https://saqibbhat07.github.io/Quantum-tunneling-sim/)**

## Features
- **Real-time numerical solver:** Uses Visscher's staggered-time finite-difference method for stable, unitary time evolution.
- **Interactive controls:** Adjust particle energy ($E$), barrier height ($V_0$), and barrier width on the fly.
- **Live probability metrics:** Tracks Reflection ($R$) and Transmission ($T$) coefficients in real time.
- **Zero dependencies:** Built with vanilla HTML5 Canvas, CSS, and JavaScript.

## Run Locally
Open `index.html` in any modern browser, or serve it locally:
```bash
python3 -m http.server 8000
