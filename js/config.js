'use strict';
/* Tout ce qui se personnalise facilement est ici. */
window.K = {};
K.config = {
  pseudo: 'LionMahé',
  numero: '6',

  // Zumba : blanc à taches tigrées, collier rouge, petite moustache. Colette : tigrée, plus menue.
  chats: {
    zumba:   { nom: 'Zumba',   poil: '#fbf8f1', taches: '#6f6257', motif: '#332d2a', ventre: '#fffdf8', yeux: '#b9cf9a', collier: '#d3242f', moustache: '#8a6a55' },
    colette: { nom: 'Colette', robe: 'tigre', taille: .9, poil: '#a0978b', motif: '#443e3a', ventre: '#cfc6b8', yeux: '#d5cf76', nez: '#b8695c' }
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
      pourquoi: 'Comme le Lego que tu t’étais mis dans le nez, bébé. Un seul a suffi pour finir aux urgences.',
      regles: ['Touche les Briques avant qu’elles tirent.', 'La tête vaut double.', 'Ne tire jamais sur Zumba ni Colette.'],
      sms: [
        ['x', 'Bienvenue à Los Krazy, LionMahé.'],
        ['x', 'J’ai un truc pour toi. Il est dans un coffre à 3 chiffres.'],
        ['moi', 'Et le code ?'],
        ['x', 'Un chiffre par mission. Rien n’est gratuit ici.'],
        ['x', 'Pour commencer : les Briques ont envahi le quartier. Et leur chef a une vieille histoire avec toi.'],
        ['moi', 'Je le connais ?'],
        ['x', 'T’étais bébé, tu t’en souviens pas. Nous, si : un Lego, ton nez, les urgences.'],
        ['x', 'Des années plus tard, il est de retour. Même nez.']
      ]
    },
    run: {
      titre: 'Le dernier Tasty Crousty', lieu: 'Boulevard de Los Krazy', chiffre: '2',
      pourquoi: 'Comme les 2 ans, ou presque, où tu squattais mon lit à l’époque. Le tien était libre, pourtant.',
      regles: ['Garde le pouce sur l’écran : la voiture se place juste au-dessus.', 'Chaque Tasty Crousty ramassé donne un coup de boost.', 'Un choc : 2 s de pénalité et une étoile. À 5, tu es pris.'],
      sms: [
        ['x', 'Propre. Et cette fois, sans passer par les urgences.'],
        ['x', 'Mission 2. Le dernier Tasty Crousty de la ville est dans ta caisse. Toute la police le veut.'],
        ['moi', 'Je le mange ou je le livre ?'],
        ['x', 'Tu roules. Et attention aux lits sur la route.'],
        ['moi', 'Des lits ?'],
        ['x', 'Souviens-toi, à l’époque : t’as squatté le mien pendant presque 2 ans.'],
        ['moi', 'Y a prescription, non ?'],
        ['x', 'Pas à Los Krazy.']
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
