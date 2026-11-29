
/* =========================================
   AQUALYS - CLASSE KOI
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

        // Vitesse en pixels par seconde
        this.vitesse = 25 + Math.random() * 25;

        // Vitesse de rotation
        this.rotation = 0;

        // Animation de la nage
        this.phase = Math.random() * Math.PI * 2;
        this.frequence = 3 + Math.random() * 2;

        // Variation du comportement
        this.tempsDirection = 0;

        // Transparence sous l'eau
        this.opacite = 0.85 + Math.random() * 0.15;
    }

    /* =====================================
       MISE À JOUR DU POISSON
    ===================================== */

    update(delta, largeur, hauteur, souris) {

        this.tempsDirection -= delta;

        // Changement progressif de direction
        if (this.tempsDirection <= 0) {

            this.rotation = (Math.random() - 0.5) * 0.8;

            this.tempsDirection = 2 + Math.random() * 4;
        }

        this.angle += this.rotation * delta;

        // Éviter les bords du bassin
        const marge = Math.min(
            this.taille * 0.65,
            largeur / 4,
            hauteur / 4
        );

        let directionX = 0;
        let directionY = 0;

        if (this.x < marge) {
            directionX += 1;
        }

        if (this.x > largeur - marge) {
            directionX -= 1;
        }

        if (this.y < marge) {
            directionY += 1;
        }

        if (this.y > hauteur - marge) {
            directionY -= 1;
        }

        // Réaction au passage de la souris
        let vitesseActuelle = this.vitesse;

        if (souris.active) {

            const dx = this.x - souris.x;
            const dy = this.y - souris.y;

            const distance = Math.hypot(dx, dy);

            if (distance < 110 && distance > 0) {

                directionX += (dx / distance) * 2;
                directionY += (dy / distance) * 2;

                vitesseActuelle *= 1.6;
            }
        }

        // Orientation progressive vers la direction souhaitée
        if (directionX !== 0 || directionY !== 0) {

            const angleCible = Math.atan2(
                directionY,
                directionX
            );

            const difference = Math.atan2(
                Math.sin(angleCible - this.angle),
                Math.cos(angleCible - this.angle)
            );

            this.angle += difference * Math.min(delta * 2.5, 1);
        }

        // Déplacement
        this.x += Math.cos(this.angle) * vitesseActuelle * delta;
        this.y += Math.sin(this.angle) * vitesseActuelle * delta;

        // Sécurité : empêcher les sorties complètes
        this.x = Math.max(0, Math.min(largeur, this.x));
        this.y = Math.max(0, Math.min(hauteur, this.y));

        // Progression de l'animation de nage
        this.phase += delta * this.frequence;
    }

    /* =====================================
       AFFICHAGE DU POISSON
    ===================================== */

    draw(ctx) {

        if (!this.image.complete || !this.image.naturalWidth) {
            return;
        }

        const largeurImage = this.image.naturalWidth;
        const hauteurImage = this.image.naturalHeight;

        const hauteurPoisson = this.taille;

        const largeurPoisson =
            hauteurPoisson * largeurImage / hauteurImage;

        ctx.save();

        // Position du poisson
        ctx.translate(this.x, this.y);

        // Les images ont la tête orientée vers le bas
        ctx.rotate(this.angle - Math.PI / 2);

        // Ombre sous le poisson
        ctx.save();

        ctx.fillStyle = "rgba(0, 25, 35, 0.18)";

        ctx.beginPath();

        ctx.ellipse(
            5,
            5,
            largeurPoisson * 0.17,
            hauteurPoisson * 0.38,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();
        ctx.restore();

        // Apparence sous l'eau
        ctx.globalAlpha = this.opacite;

        // Découpage virtuel de l'image
        const bandes = 60;

        const hauteurBandeImage = hauteurImage / bandes;

        const hauteurBandePoisson = hauteurPoisson / bandes;

        for (let i = 0; i < bandes; i++) {

            const progression = i / bandes;

            // La queue est située en haut de l'image.
            // Elle doit onduler davantage que la tête.
            const intensite = Math.pow(1 - progression, 2);

            const ondulation =
                Math.sin(
                    this.phase - progression * 5
                ) *
                intensite *
                hauteurPoisson * 0.09;

            ctx.drawImage(

                this.image,

                // Partie de l'image originale
                0,
                i * hauteurBandeImage,
                largeurImage,
                hauteurBandeImage,

                // Position sur le canvas
                -largeurPoisson / 2 + ondulation,
                -hauteurPoisson / 2 + i * hauteurBandePoisson,
                largeurPoisson,
                hauteurBandePoisson + 0.5
            );
        }

        ctx.restore();
    }
}
