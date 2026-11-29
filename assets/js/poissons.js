
/* =========================================
   AQUALYS - CLASSE KOI
   Version 2 : comportement naturel
========================================= */

"use strict";

class Koi {

    constructor(image, largeur, hauteur, taille) {

        this.image = image;

        // Position initiale
        this.x = largeur * (0.2 + Math.random() * 0.6);
        this.y = hauteur * (0.2 + Math.random() * 0.6);

        // Taille du poisson
        this.taille = taille;

        // Direction initiale
        this.angle = Math.random() * Math.PI * 2;

        // Vitesses du poisson
        this.vitesseBase = 55 + Math.random() * 20;
        this.vitesse = this.vitesseBase;
        this.vitesseCible = this.vitesseBase;

        // Rotation progressive
        this.rotation = 0;
        this.rotationCible = 0;

        // Animation de la nage
        this.phase = Math.random() * Math.PI * 2;
        this.frequence = 2.5 + Math.random() * 1.5;

        // Variation du comportement
        this.tempsDirection = 0;
        this.tempsVitesse = 0;

        // Apparence sous l'eau
        this.opacite = 0.88 + Math.random() * 0.12;
    }

    /* =====================================
       MISE À JOUR DU POISSON
    ===================================== */

    update(delta, largeur, hauteur, souris, poissons = []) {

        /* CHANGEMENT NATUREL DE DIRECTION */

        this.tempsDirection -= delta;

        if (this.tempsDirection <= 0) {

            this.rotationCible =
                (Math.random() - 0.5) * 0.8;

            this.tempsDirection =
                2 + Math.random() * 5;
        }

        // Rotation progressive
        this.rotation +=
            (this.rotationCible - this.rotation) *
            Math.min(delta * 1.5, 1);

        this.angle += this.rotation * delta;

        /* VARIATION NATURELLE DE LA VITESSE */

        this.tempsVitesse -= delta;

        if (this.tempsVitesse <= 0) {

            this.vitesseCible =
                this.vitesseBase *
                (0.65 + Math.random() * 0.7);

            this.tempsVitesse =
                3 + Math.random() * 6;
        }

        let vitesseSouhaitee = this.vitesseCible;

        /* DIRECTION ACTUELLE */

        let directionX = Math.cos(this.angle);
        let directionY = Math.sin(this.angle);

        /* =====================================
           ÉVITEMENT DES AUTRES POISSONS
        ===================================== */

        for (const autre of poissons) {

            // Ne pas se comparer à soi-même
            if (autre === this) {
                continue;
            }

            const dx = this.x - autre.x;
            const dy = this.y - autre.y;

            const distance = Math.hypot(dx, dy);

            const distanceSecurite =
                (this.taille + autre.taille) * 0.45;

            if (
                distance < distanceSecurite &&
                distance > 0
            ) {

                const force =
                    1 - distance / distanceSecurite;

                directionX +=
                    (dx / distance) * force * 3;

                directionY +=
                    (dy / distance) * force * 3;

                // Ralentir lorsqu'un poisson est proche
                vitesseSouhaitee *= 0.85;
            }
        }

        /* =====================================
           ÉVITEMENT DES BORDS DU BASSIN
        ===================================== */

        const marge = Math.min(
            this.taille * 0.9,
            largeur / 4,
            hauteur / 4
        );

        // Bord gauche
        if (this.x < marge) {

            directionX +=
                (1 - this.x / marge) * 3;
        }

        // Bord droit
        if (this.x > largeur - marge) {

            directionX -=
                (1 - (largeur - this.x) / marge) * 3;
        }

        // Bord supérieur
        if (this.y < marge) {

            directionY +=
                (1 - this.y / marge) * 3;
        }

        // Bord inférieur
        if (this.y > hauteur - marge) {

            directionY -=
                (1 - (hauteur - this.y) / marge) * 3;
        }

        /* =====================================
           RÉACTION À LA SOURIS
        ===================================== */

        if (souris.active) {

            const dx = this.x - souris.x;
            const dy = this.y - souris.y;

            const distance = Math.hypot(dx, dy);

            const rayonReaction = 130;

            if (
                distance < rayonReaction &&
                distance > 0
            ) {

                const force =
                    1 - distance / rayonReaction;

                directionX +=
                    (dx / distance) * force * 4;

                directionY +=
                    (dy / distance) * force * 4;

                // Accélération progressive
                vitesseSouhaitee =
                    this.vitesseBase * (1 + force);
            }
        }

        /* =====================================
           ORIENTATION PROGRESSIVE
        ===================================== */

        const angleCible = Math.atan2(
            directionY,
            directionX
        );

        const difference = Math.atan2(
            Math.sin(angleCible - this.angle),
            Math.cos(angleCible - this.angle)
        );

        this.angle +=
            difference * Math.min(delta * 2.5, 1);

        /* =====================================
           ACCÉLÉRATION ET RALENTISSEMENT
        ===================================== */

        vitesseSouhaitee = Math.max(
            this.vitesseBase * 0.45,
            vitesseSouhaitee
        );

        this.vitesse +=
            (vitesseSouhaitee - this.vitesse) *
            Math.min(delta * 1.8, 1);

        /* DÉPLACEMENT */

        this.x +=
            Math.cos(this.angle) *
            this.vitesse *
            delta;

        this.y +=
            Math.sin(this.angle) *
            this.vitesse *
            delta;

        // Empêcher les sorties complètes du bassin
        const limite = Math.min(
            this.taille * 0.3,
            largeur / 4,
            hauteur / 4
        );

        this.x = Math.max(
            limite,
            Math.min(largeur - limite, this.x)
        );

        this.y = Math.max(
            limite,
            Math.min(hauteur - limite, this.y)
        );

        /* =====================================
           ANIMATION DES BATTEMENTS DE QUEUE
        ===================================== */

        const facteurVitesse =
            this.vitesse / this.vitesseBase;

        this.phase +=
            delta *
            this.frequence *
            facteurVitesse;
    }

    /* =====================================
       AFFICHAGE DU POISSON
    ===================================== */

    draw(ctx) {

        if (
            !this.image.complete ||
            !this.image.naturalWidth
        ) {
            return;
        }

        const largeurImage = this.image.naturalWidth;
        const hauteurImage = this.image.naturalHeight;

        const hauteurPoisson = this.taille;

        const largeurPoisson =
            hauteurPoisson *
            largeurImage / hauteurImage;

        ctx.save();

        // Position du poisson
        ctx.translate(this.x, this.y);

        // Orientation dans le sens de la nage
        ctx.rotate(this.angle - Math.PI / 2);

        /* =====================================
           OMBRE DOUCE SOUS LE POISSON
        ===================================== */

        ctx.save();

        ctx.translate(4, 6);

        ctx.scale(
            largeurPoisson * 0.20,
            hauteurPoisson * 0.42
        );

        const ombre = ctx.createRadialGradient(
            0, 0, 0,
            0, 0, 1
        );

        ombre.addColorStop(
            0, "rgba(0, 25, 35, 0.20)"
        );

        ombre.addColorStop(
            0.6, "rgba(0, 25, 35, 0.10)"
        );

        ombre.addColorStop(
            1, "rgba(0, 25, 35, 0)"
        );

        ctx.fillStyle = ombre;

        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        /* APPARENCE SOUS L'EAU */

        ctx.globalAlpha = this.opacite;

        /* =====================================
           DÉFORMATION DU CORPS
        ===================================== */

        const bandes = 60;

        const hauteurBandeImage =
            hauteurImage / bandes;

        const hauteurBandePoisson =
            hauteurPoisson / bandes;

        const facteurVitesse = Math.min(
            this.vitesse / this.vitesseBase,
            1.8
        );

        for (let i = 0; i < bandes; i++) {

            const progression = i / bandes;

            // La queue bouge plus que la tête
            const intensite =
                Math.pow(1 - progression, 2);

            // Amplitude de la nage
            const amplitude =
                hauteurPoisson *
                0.065 *
                facteurVitesse;

            const ondulation =
                Math.sin(
                    this.phase - progression * 5
                ) *
                intensite *
                amplitude;

            ctx.drawImage(

                this.image,

                // Partie de l'image originale
                0,
                i * hauteurBandeImage,
                largeurImage,
                hauteurBandeImage,

                // Partie dessinée sur le canvas
                -largeurPoisson / 2 + ondulation,
                -hauteurPoisson / 2 +
                    i * hauteurBandePoisson,

                largeurPoisson,
                hauteurBandePoisson + 0.35
            );
        }

        ctx.restore();
    }
}
