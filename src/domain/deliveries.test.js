import { describe, expect, it } from 'vitest';
import { classifyDelivery, deliveryStatus, filterDeliveries, getDeliveryAlert } from './deliveries.js';

const now = new Date('2026-12-04T10:00:00');
const delivery = overrides => ({
  id: '2048',
  orderId: 'PED-2048',
  promisedAt: '2026-12-06T10:00:00',
  deliveredAt: null,
  ...overrides,
});

describe('classifyDelivery', () => {
  it('classifica uma entrega com prazo distante como em trânsito', () => {
    expect(classifyDelivery(delivery(), now)).toBe(deliveryStatus.IN_TRANSIT);
  });

  it('identifica risco quando faltam exatamente 24 horas ou menos', () => {
    expect(classifyDelivery(delivery({ promisedAt: '2026-12-05T10:00:00' }), now))
      .toBe(deliveryStatus.AT_RISK);
  });

  it('identifica entrega vencida que ainda não foi concluída', () => {
    expect(classifyDelivery(delivery({ promisedAt: '2026-12-04T09:59:00' }), now))
      .toBe(deliveryStatus.OVERDUE);
  });

  it('diferencia entrega realizada no prazo e com atraso', () => {
    expect(classifyDelivery(delivery({ deliveredAt: '2026-12-06T09:00:00' }), now))
      .toBe(deliveryStatus.ON_TIME);
    expect(classifyDelivery(delivery({ deliveredAt: '2026-12-06T11:00:00' }), now))
      .toBe(deliveryStatus.LATE_DELIVERED);
  });

  it('rejeita data realizada inválida', () => {
    expect(() => classifyDelivery(delivery({ deliveredAt: 'data-inválida' }), now))
      .toThrow('data de entrega realizada é inválida');
  });

  it('usa a data realizada para definir se a entrega cumpriu o prazo', () => {
    expect(classifyDelivery(delivery({
      promisedAt: '2026-12-05T10:00:00',
      deliveredAt: '2026-12-05T09:30:00',
    }), now)).toBe(deliveryStatus.ON_TIME);
    expect(classifyDelivery(delivery({
      promisedAt: '2026-12-05T10:00:00',
      deliveredAt: '2026-12-05T10:30:00',
    }), now)).toBe(deliveryStatus.LATE_DELIVERED);
  });

  it('rejeita data prometida inválida', () => {
    expect(() => classifyDelivery(delivery({ promisedAt: 'data-inválida' }), now))
      .toThrow('data prometida válida');
  });
});

describe('getDeliveryAlert', () => {
  it('não cria alerta para entrega sem risco', () => {
    expect(getDeliveryAlert(delivery(), now)).toBeNull();
  });

  it('gera alerta alto para entrega em risco', () => {
    const alert = getDeliveryAlert(delivery({ promisedAt: '2026-12-05T09:00:00' }), now);
    expect(alert).toMatchObject({ id: 'ENTREGA-2048', severity: 'Alto', status: 'Aberto' });
  });

  it('gera alerta crítico quando uma entrega foi concluída com atraso', () => {
    const alert = getDeliveryAlert(delivery({
      promisedAt: '2026-12-05T10:00:00',
      deliveredAt: '2026-12-05T11:00:00',
    }), now);
    expect(alert).toMatchObject({
      severity: 'Crítico',
      deliveryStatus: deliveryStatus.LATE_DELIVERED,
    });
  });

  it('gera alerta crítico para entrega atrasada', () => {
    const alert = getDeliveryAlert(delivery({ promisedAt: '2026-12-04T09:00:00' }), now);
    expect(alert.severity).toBe('Crítico');
  });
});

describe('filterDeliveries', () => {
  const deliveries = [{ id: '1', status: 'Em trânsito' }, { id: '2', status: 'Atrasada' }];
  it('retorna todas quando o filtro está em Todas', () => {
    expect(filterDeliveries(deliveries)).toHaveLength(2);
  });
  it('filtra somente o status solicitado', () => {
    expect(filterDeliveries(deliveries, 'Atrasada')).toEqual([deliveries[1]]);
  });
});
