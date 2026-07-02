module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('amenities', [
      { name: 'Estacionamiento' },
      { name: 'Vestuarios' },
      { name: 'Duchas' },
      { name: 'Buffet / Bar' },
      { name: 'WiFi' },
      { name: 'Iluminación Nocturna' },
      { name: 'Alquiler de Equipo' },
      { name: 'Cancha de Entrenamiento' },
      { name: 'Zona de Hidratación' },
      { name: 'Aire Acondicionado' },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('amenities', null, {});
  },
};
