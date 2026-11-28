
/* =========================================
   AQUALYS - PAGE D'ACCUEIL
========================================= */

"use strict";

// Récupération du canvas
const canvas = document.getElementById("pond-canvas");
const ctx = canvas.getContext("2d");

// Adaptation du canvas à la taille de l'écran
function redimensionnerCanvas() {

    const ratio = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// Initialisation
redimensionnerCanvas();

// Redimensionnement automatique
window.addEventListener("resize", redimensionnerCanvas);

// Vérification du chargement
console.log("Aqualys : initialisation réussie !");
