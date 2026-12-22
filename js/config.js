'use strict';
/* Tout ce qui se personnalise facilement est ici. */
window.K = {};
K.config = {
  pseudo: 'LionMahé',
  numero: '6',

  // Couleurs des chats : poil, taches/rayures, ventre, yeux.
  chats: {
    zumba:   { nom: 'Zumba',   poil: '#e8893a', motif: '#b95a1c', ventre: '#ffe3bd', yeux: '#2fae7a' },
    colette: { nom: 'Colette', poil: '#4b5560', motif: '#2b333c', ventre: '#f4f1ea', yeux: '#f2b632' }
  },

  // TES scores à battre. Joue, puis remplace null par ton score
  // (clutch et hoops : des points ; run : un temps en secondes, ex. 58.4).
  aBattre: { clutch: null, run: null, hoops: null },

  // Médailles : [or, argent, bronze]. Pour "run", plus petit = meilleur.
  medailles: {
    clutch: [15000, 10000, 5000],
    run:    [50, 55, 63],
    hoops:  [90, 50, 20]
  },

  missions: {
    clutch: {
      titre: 'Opération Lego', lieu: 'Le quartier des Briques', chiffre: '1',
      pourquoi: 'Comme le nombre de Lego que tu t’es mis dans le nez.',
      regles: ['Touche les Briques avant qu’elles tirent.', 'La tête vaut double.', 'Ne tire jamais sur Zumba ni Colette.'],
      sms: [
        ['x', 'Bienvenue à Los Krazy, LionMahé.'],
        ['x', 'J’ai un truc pour toi. Il est dans un coffre à 3 chiffres.'],
        ['moi', 'Et le code ?'],
        ['x', 'Un chiffre par mission. Rien n’est gratuit ici.'],
        ['x', 'Pour commencer : les Briques ont envahi le quartier. Et l’une d’elles s’est planquée là où tu sais.'],
        ['moi', 'Où ça ?'],
        ['x', 'Dans un nez. Encore.']
      ]
    },
    run: {
      titre: 'Le dernier Tasty Crousty', lieu: 'Boulevard de Los Krazy', chiffre: '2',
      pourquoi: 'Comme le nombre d’années passées dans mon lit. Presque.',
      regles: ['Glisse ou touche à gauche et à droite pour changer de voie.', 'Chaque Tasty Crousty ramassé donne un coup de boost.', 'Un choc = une étoile. À 5 étoiles, tu es pris.'],
      sms: [
        ['x', 'Propre. Un Lego de moins aux urgences.'],
        ['x', 'Mission 2. Le dernier Tasty Crousty de la ville est dans ta caisse. Toute la police le veut.'],
        ['moi', 'Je le mange ou je le livre ?'],
        ['x', 'Tu roules. Et attention aux lits sur la route.'],
        ['moi', 'Des lits ?'],
        ['x', 'Quelqu’un a squatté le mien pendant presque 2 ans. J’ai fini par tout sortir.']
      ]
    },
    hoops: {
      titre: 'Buzzer sur Grand Line', lieu: 'Quelque part en mer', chiffre: '6',
      pourquoi: 'Ton numéro. Évidemment.',
      regles: ['Glisse vers le panier pour tirer.', '3 paniers de suite : ballon en feu, points doublés.', 'Le tout dernier tir vaut triple.'],
      sms: [
        ['x', 'Il reste un chiffre. Il est au large, sur un bateau pirate.'],
        ['moi', 'Comme dans One Piece ?'],
        ['x', 'Pareil, sauf que le trésor est derrière un panier de basket.'],
        ['x', 'Ton maillot 6 t’attend sur le pont. Colette est en défense, et elle ne rigole pas.'],
        ['moi', 'Et Zumba ?'],
        ['x', 'Arbitre. Corrompu.']
      ]
    }
  },

  // Phrase finale, encodée pour ne pas se faire spoiler en ouvrant le code.
  // Pour la changer : btoa(unescape(encodeURIComponent('ta phrase'))) dans la console du navigateur.
  phrase: 'SmUgc3VpcyBsZSB0cm91ZHVjIHVsdGltZQ=='
};
