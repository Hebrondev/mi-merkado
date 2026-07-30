import { migrateV1ToV2 } from '../src/store/migrations';

const runTests = () => {
  console.log('--- Corriendo pruebas de Migración V1 -> V2 ---\n');

  // Caso 1: Lista activa con productos
  const v1ActiveList = {
    schemaVersion: 1,
    activeListId: 'list1',
    hasHydrated: true,
    lists: [
      {
        id: 'list1',
        title: 'Mercado de prueba',
        status: 'active',
        createdAt: '2026-07-26T12:00:00Z',
        updatedAt: '2026-07-26T12:05:00Z',
        completedAt: null,
        items: [
          {
            id: 'item1',
            name: 'Leche',
            quantity: 2,
            unit: 'litros',
            isChecked: true,
            createdAt: '2026-07-26T12:01:00Z',
            checkedAt: '2026-07-26T12:05:00Z',
            position: 0
          }
        ]
      }
    ]
  };
  const res1 = migrateV1ToV2(v1ActiveList);
  console.log('Caso 1 (Activa con prods):', 
    res1.schemaVersion === 2 && 
    res1.lists[0].items[0].storeName === null &&
    res1.lists[0].items[0].priceCop === null &&
    Array.isArray(res1.customStores) ? 'OK' : 'FALLÓ'
  );

  // Caso 2: Múltiples listas históricas y una completa
  const v1Historical = {
    schemaVersion: 1,
    activeListId: null,
    hasHydrated: false,
    lists: [
      {
        id: 'list2',
        title: 'Mercado pasado',
        status: 'completed',
        createdAt: '2026-07-20T12:00:00Z',
        updatedAt: '2026-07-20T14:00:00Z',
        completedAt: '2026-07-20T14:00:00Z',
        items: []
      }
    ]
  };
  const res2 = migrateV1ToV2(v1Historical);
  console.log('Caso 2 (Históricas):', 
    res2.schemaVersion === 2 && res2.lists[0].status === 'completed' ? 'OK' : 'FALLÓ'
  );

  // Caso 3: Estado vacío
  const v1Empty = {
    schemaVersion: 1,
    activeListId: null,
    hasHydrated: false,
    lists: []
  };
  const res3 = migrateV1ToV2(v1Empty);
  console.log('Caso 3 (Estado vacío):', 
    res3.schemaVersion === 2 && res3.lists.length === 0 ? 'OK' : 'FALLÓ'
  );

  // Caso 4: Campos incompletos (Simulando corrupción)
  const v1Corrupted = {
    activeListId: 12345, // Debería ser string o null
    lists: [
      {
        id: 'list3',
        // Falta title,
        items: [
          {
            id: 'item2',
            // Falta name y position
          },
          null // Elemento null en array
        ]
      },
      "not an object" // Lista inválida
    ]
  };
  const res4 = migrateV1ToV2(v1Corrupted);
  console.log('Caso 4 (Campos incompletos):', 
    res4.schemaVersion === 2 &&
    res4.activeListId === null && // Lo saneó
    res4.lists.length === 1 && // Ignoró el string
    res4.lists[0].title === 'Unknown List' && // Asignó fallback
    res4.lists[0].items.length === 1 && // Ignoró el null
    res4.lists[0].items[0].name === 'Unknown Item' &&
    res4.lists[0].items[0].storeName === null ? 'OK' : 'FALLÓ'
  );

  // Caso 5: Ejecución sobre estado ya en V2 (Idempotencia)
  const v2State = {
    schemaVersion: 2,
    activeListId: 'list1',
    hasHydrated: true,
    customStores: ['Mi Tienda'],
    lists: [
      {
        id: 'list1',
        title: 'Mercado',
        status: 'active',
        createdAt: '2026-07-26T12:00:00Z',
        updatedAt: '2026-07-26T12:00:00Z',
        completedAt: null,
        items: [
          {
            id: 'item1',
            name: 'Leche',
            isChecked: false,
            createdAt: '2026-07-26T12:00:00Z',
            checkedAt: null,
            position: 0,
            storeName: 'Ara',
            priceCop: 2500
          }
        ]
      }
    ]
  };
  const res5 = migrateV1ToV2(v2State);
  console.log('Caso 5 (Ya en V2 - Idempotencia):', 
    res5.schemaVersion === 2 &&
    res5.customStores[0] === 'Mi Tienda' &&
    res5.lists[0].items[0].storeName === 'Ara' &&
    res5.lists[0].items[0].priceCop === 2500 ? 'OK' : 'FALLÓ'
  );
  
  console.log('\n--- Pruebas finalizadas ---');
};

runTests();
