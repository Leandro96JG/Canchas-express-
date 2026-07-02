module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('payment_methods', [
      { name: 'Efectivo' },
      { name: 'Tarjeta de Débito' },
      { name: 'Tarjeta de Crédito' },
      { name: 'Transferencia Bancaria' },
      { name: 'Mercado Pago' },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('payment_methods', null, {});
  },
};
