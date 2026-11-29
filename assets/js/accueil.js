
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

// Création de la surface aquatique
const eau = new SurfaceEau();

// Position de la souris
const souris = {
    x: 0,
    y: 0,
    active: false
};

// Accessibilité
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

    // Suppression des anciennes ondulations
    eau.ondulations = [];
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

    const ressources = await Promise.all(

        varietes.map(async variete => ({

            image: await chargerImage(variete.chemin),
            taille: variete.taille

        }))
    );

    // Nombre de poissons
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

    // Ne pas créer de vagues sur les menus
    const element = evenement.target;

    if (
        element instanceof Element &&
        element.closest("header, footer, a, button")
    ) {
        return;
    }

    // Ondulations au déplacement
    if (!mouvementReduit.matches) {

        eau.mouvementSouris(
            souris.x,
            souris.y
        );
    }
});

/* =========================================
   INTERACTION AU CLIC
========================================= */

window.addEventListener("pointerdown", evenement => {

    const element = evenement.target;

    // Ne pas créer de vagues sur les boutons
    if (
        element instanceof Element &&
        element.closest("header, footer, a, button")
    ) {
        return;
    }

    if (!mouvementReduit.matches) {

        eau.clic(
            evenement.clientX,
            evenement.clientY
        );
    }
});

/* =========================================
   SORTIE DE LA SOURIS
========================================= */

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

    // Calcul du temps entre deux images
    const delta = dernierTemps === 0
        ? 0
        : Math.min(
            (temps - dernierTemps) / 1000,
            0.05
        );

    dernierTemps = temps;

    // Effacer le canvas
    ctx.clearRect(
        0,
        0,
        largeur,
        hauteur
    );

    if (!mouvementReduit.matches) {

        // Mise à jour des poissons
        poissons.forEach(poisson => {

            poisson.update(
                delta,
                largeur,
                hauteur,
                souris,
                poissons
            );
        });

        // Mise à jour de la surface aquatique
        eau.update(
            delta,
            largeur,
            hauteur,
            poissons
        );

    } else {

        eau.ondulations = [];
    }

    /* AFFICHAGE DES POISSONS */

    poissons.forEach(poisson => {

        poisson.draw(ctx);

    });

    /* AFFICHAGE DES ONDULATIONS */

    // Les vagues apparaissent au-dessus des poissons
    eau.draw(ctx);

    // Relancer l'animation
    requestAnimationFrame(animer);
}

/* =========================================
   DÉMARRAGE DU BASSIN
========================================= */

initialiserPoissons()
    .then(() => {

        console.log(
            "La surface aquatique est prête."
        );

        requestAnimationFrame(animer);

    })
    .catch(erreur => {

        console.error(
            "Erreur pendant l'initialisation du bassin :",
            erreur
        );

        // L'eau fonctionne même si une image manque
        requestAnimationFrame(animer);

    });
