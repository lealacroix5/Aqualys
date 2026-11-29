/* =========================================
   AQUALYS - ANIMATION DU BASSIN JAPONAIS
========================================= */

"use strict";

// Récupération du canvas
const canvas = document.getElementById("pond-canvas");
const ctx = canvas.getContext("2d");

// Dimensions du bassin
let largeur = window.innerWidth;
let hauteur = window.innerHeight;

// Liste des poissons
const poissons = [];

// Position de la souris
const souris = {
    x: 0,
    y: 0,
    active: false
};

// Gestion de l'accessibilité
const mouvementReduit = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

/* =========================================
   REDIMENSIONNEMENT DU CANVAS
========================================= */

function redimensionnerCanvas() {

    const ancienneLargeur = largeur;
    const ancienneHauteur = hauteur;

    largeur = window.innerWidth;
    hauteur = window.innerHeight;

    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = Math.round(largeur * ratio);
    canvas.height = Math.round(hauteur * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Repositionnement des poissons
    poissons.forEach(poisson => {

        poisson.x *= largeur / ancienneLargeur;
        poisson.y *= hauteur / ancienneHauteur;

    });
}

window.addEventListener(
    "resize",
    redimensionnerCanvas
);

redimensionnerCanvas();

/* =========================================
   CHARGEMENT DES IMAGES
========================================= */

function chargerImage(chemin) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        image.onload = () => resolve(image);

        image.onerror = () => reject(
            new Error("Image introuvable : " + chemin)
        );

        image.src = chemin;
    });
}

/* =========================================
   CRÉATION DES CARPES KOÏ
========================================= */

async function initialiserPoissons() {

    const varietes = [

        {
            chemin: "assets/images/poissons/koi-orange.png",
            taille: 170
        },

        {
            chemin: "assets/images/poissons/koi-noire.png",
            taille: 155
        },

        {
            chemin: "assets/images/poissons/koi-doree.png",
            taille: 180
        },

        {
            chemin: "assets/images/poissons/koi-tricolore.png",
            taille: 165
        }

    ];

    // Chargement des quatre images
    const ressources = await Promise.all(

        varietes.map(async variete => ({

            image: await chargerImage(variete.chemin),
            taille: variete.taille

        }))
    );

    // Nombre de poissons selon la taille de l'écran
    const nombrePoissons = largeur < 600 ? 4 : 8;

    const facteurTaille = largeur < 600 ? 0.65 : 1;

    for (let i = 0; i < nombrePoissons; i++) {

        const ressource =
            ressources[i % ressources.length];

        const taille =
            ressource.taille *
            facteurTaille *
            (0.85 + Math.random() * 0.25);

        const poisson = new Koi(
            ressource.image,
            largeur,
            hauteur,
            taille
        );

        poissons.push(poisson);
    }

    console.log(
        poissons.length + " carpes koi ont rejoint le bassin."
    );
}

/* =========================================
   INTERACTION AVEC LA SOURIS
========================================= */

window.addEventListener("pointermove", evenement => {

    souris.x = evenement.clientX;
    souris.y = evenement.clientY;
    souris.active = true;

});

document.documentElement.addEventListener(
    "pointerleave",
    () => {
        souris.active = false;
    }
);

window.addEventListener("pointerup", evenement => {

    if (evenement.pointerType !== "mouse") {
        souris.active = false;
    }
});

window.addEventListener("pointercancel", () => {
    souris.active = false;
});

window.addEventListener("blur", () => {
    souris.active = false;
});

/* =========================================
   BOUCLE D'ANIMATION
========================================= */

let dernierTemps = 0;

function animer(temps) {

    // Calcul du temps écoulé entre deux images
    const delta = dernierTemps === 0
        ? 0
        : Math.min((temps - dernierTemps) / 1000, 0.05);

    dernierTemps = temps;

    // Effacer le canvas
    ctx.clearRect(0, 0, largeur, hauteur);

    // Mettre à jour et afficher les poissons
    poissons.forEach(poisson => {

        if (!mouvementReduit.matches) {

           poisson.update(
                delta,
                largeur,
                hauteur,
                souris,
                poissons
            );
        }

        poisson.draw(ctx);

    });

    // Relancer l'animation
    requestAnimationFrame(animer);
}

/* =========================================
   DÉMARRAGE DU BASSIN
========================================= */

initialiserPoissons()
    .then(() => {

        requestAnimationFrame(animer);

    })
    .catch(erreur => {

        console.error(
            "Erreur pendant l'initialisation du bassin :",
            erreur
        );

    });
