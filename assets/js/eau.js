
/* =========================================
   AQUALYS - ANIMATION DE L'EAU
========================================= */

"use strict";

/* =========================================
   CLASSE ONDULATION
========================================= */

class Ondulation {

    constructor(x, y, puissance = 1) {

        // Position de l'ondulation
        this.x = x;
        this.y = y;

        // Puissance de l'ondulation
        this.puissance = puissance;

        // Durée de vie
        this.age = 0;
        this.duree = 1.6;

        // Rayon maximal
        this.rayonMax = 85 * puissance;

        // Transparence
        this.opacite = 0.45;

        // Nombre de cercles
        this.nombreCercles = 3;
    }

    /* MISE À JOUR */

    update(delta) {

        this.age += delta;
    }

    /* VÉRIFICATION DE LA DURÉE DE VIE */

    estTerminee() {

        return this.age >= this.duree;
    }

    /* AFFICHAGE */

    draw(ctx) {

        const progression = Math.min(
            this.age / this.duree,
            1
        );

        const rayonPrincipal =
            5 + progression * this.rayonMax;

        const transparence =
            this.opacite *
            Math.pow(1 - progression, 1.5);

        ctx.save();

        for (
            let i = 0;
            i < this.nombreCercles;
            i++
        ) {

            const rayon =
                rayonPrincipal -
                i * 12 * this.puissance;

            if (rayon <= 0) {
                continue;
            }

            // Partie lumineuse de la vague
            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                rayon,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(190, 255, 248, ${transparence})`;

            ctx.lineWidth =
                1.5 * (1 - progression) + 0.3;

            ctx.stroke();

            // Partie sombre de la vague
            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y + 1.5,
                rayon + 1.5,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(0, 40, 55, ${transparence * 0.5})`;

            ctx.lineWidth = 1;

            ctx.stroke();
        }

        ctx.restore();
    }
}

/* =========================================
   GESTION DE LA SURFACE DE L'EAU
========================================= */

class SurfaceEau {

    constructor() {

        // Liste des ondulations actives
        this.ondulations = [];

        // Limite pour les performances
        this.maximumOndulations = 80;

        // Gestion des ondulations naturelles
        this.tempsNaturel = 0;

        // Gestion des mouvements des poissons
        this.tempsPoissons = new WeakMap();

        // Gestion de la souris
        this.derniereSouris = {
            x: 0,
            y: 0,
            temps: 0
        };
    }

    /* =====================================
       AJOUTER UNE ONDULATION
    ===================================== */

    ajouterOndulation(x, y, puissance = 1) {

        if (
            this.ondulations.length >=
            this.maximumOndulations
        ) {

            this.ondulations.shift();
        }

        this.ondulations.push(
            new Ondulation(x, y, puissance)
        );
    }

    /* =====================================
       ONDULATIONS DE LA SOURIS
    ===================================== */

    mouvementSouris(x, y) {

        const maintenant = performance.now();

        const distance = Math.hypot(
            x - this.derniereSouris.x,
            y - this.derniereSouris.y
        );

        const tempsEcoule =
            maintenant - this.derniereSouris.temps;

        // Éviter de créer trop de vagues
        if (distance > 18 && tempsEcoule > 65) {

            this.ajouterOndulation(x, y, 0.65);

            this.derniereSouris = {
                x: x,
                y: y,
                temps: maintenant
            };
        }
    }

    /* =====================================
       ONDULATIONS AU CLIC
    ===================================== */

    clic(x, y) {

        this.ajouterOndulation(x, y, 1.6);
    }

    /* =====================================
       ONDULATIONS DES POISSONS
    ===================================== */

    animerPoissons(delta, poissons) {

        for (const poisson of poissons) {

            let temps =
                this.tempsPoissons.get(poisson);

            if (temps === undefined) {

                temps = Math.random() * 1.2;
            }

            temps -= delta;

            if (temps <= 0) {

                // Position derrière le poisson
                const x =
                    poisson.x -
                    Math.cos(poisson.angle) *
                    poisson.taille * 0.35;

                const y =
                    poisson.y -
                    Math.sin(poisson.angle) *
                    poisson.taille * 0.35;

                // Petites vagues derrière les carpes
                this.ajouterOndulation(x, y, 0.4);

                temps = 0.8 + Math.random() * 1.2;
            }

            this.tempsPoissons.set(poisson, temps);
        }
    }

    /* =====================================
       ONDULATIONS NATURELLES
    ===================================== */

    animerNature(delta, largeur, hauteur) {

        this.tempsNaturel -= delta;

        if (this.tempsNaturel <= 0) {

            const x =
                largeur * (0.1 + Math.random() * 0.8);

            const y =
                hauteur * (0.1 + Math.random() * 0.8);

            const puissance =
                0.3 + Math.random() * 0.4;

            this.ajouterOndulation(
                x,
                y,
                puissance
            );

            this.tempsNaturel =
                2 + Math.random() * 4;
        }
    }

    /* =====================================
       MISE À JOUR GÉNÉRALE
    ===================================== */

    update(delta, largeur, hauteur, poissons) {

        this.animerNature(
            delta,
            largeur,
            hauteur
        );

        this.animerPoissons(
            delta,
            poissons
        );

        // Mise à jour des ondulations
        this.ondulations.forEach(ondulation => {

            ondulation.update(delta);

        });

        // Suppression des ondulations terminées
        this.ondulations =
            this.ondulations.filter(ondulation => {

                return !ondulation.estTerminee();

            });
    }

    /* =====================================
       AFFICHAGE GÉNÉRAL
    ===================================== */

    draw(ctx) {

        this.ondulations.forEach(ondulation => {

            ondulation.draw(ctx);

        });
    }
}
