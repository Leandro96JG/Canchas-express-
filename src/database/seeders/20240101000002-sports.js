module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('sports', [
      { name: 'Fútbol' },
      { name: 'Tenis' },
      { name: 'Pádel' },
      { name: 'Baloncesto' },
      { name: 'Voleibol' },
      { name: 'Handball' },
      { name: 'Rugby' },
      { name: 'Hockey' },
    ]);

    await queryInterface.bulkInsert('field_types', [
      { sport_id: 1, name: 'Fútbol 5' },
      { sport_id: 1, name: 'Fútbol 7' },
      { sport_id: 1, name: 'Fútbol 11' },
      { sport_id: 2, name: 'Polvo de Ladrillo' },
      { sport_id: 2, name: 'Césped' },
      { sport_id: 2, name: 'Dura' },
      { sport_id: 3, name: 'Pádel Cristal' },
      { sport_id: 3, name: 'Pádel Muro' },
      { sport_id: 4, name: 'Baloncesto 3x3' },
      { sport_id: 4, name: 'Baloncesto 5x5' },
      { sport_id: 5, name: 'Voleibol Playa' },
      { sport_id: 5, name: 'Voleibol Indoor' },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('field_types', null, {});
    await queryInterface.bulkDelete('sports', null, {});
  },
};
