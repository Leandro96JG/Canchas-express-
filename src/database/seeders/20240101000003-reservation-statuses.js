module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('reservation_status', [
      { name: 'PENDING' },
      { name: 'CONFIRMED' },
      { name: 'CANCELLED' },
      { name: 'COMPLETED' },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('reservation_status', null, {});
  },
};
