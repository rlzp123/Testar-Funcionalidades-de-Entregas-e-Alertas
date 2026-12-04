const DAY_MS = 24 * 60 * 60 * 1000;

export const deliveryStatus = {
  ON_TIME: 'Entregue no prazo',
  LATE_DELIVERED: 'Entregue com atraso',
  IN_TRANSIT: 'Em trânsito',
  AT_RISK: 'Risco de atraso',
  OVERDUE: 'Atrasada',
};

/**
 * Classifica uma entrega usando a data prometida, a data real de entrega
 * (quando existir) e uma referência temporal injetável para testes.
 */
export function classifyDelivery(delivery, now = new Date()) {
  const promisedAt = new Date(delivery.promisedAt);
  if (Number.isNaN(promisedAt.getTime())) {
    throw new TypeError('A entrega precisa de uma data prometida válida.');
  }

  if (delivery.deliveredAt) {
    const deliveredAt = new Date(delivery.deliveredAt);
    if (Number.isNaN(deliveredAt.getTime())) {
      throw new TypeError('A data de entrega realizada é inválida.');
    }
    return deliveredAt <= promisedAt
      ? deliveryStatus.ON_TIME
      : deliveryStatus.LATE_DELIVERED;
  }

  const remaining = promisedAt.getTime() - new Date(now).getTime();
  if (remaining < 0) return deliveryStatus.OVERDUE;
  if (remaining <= DAY_MS) return deliveryStatus.AT_RISK;
  return deliveryStatus.IN_TRANSIT;
}

export function getDeliveryAlert(delivery, now = new Date()) {
  const status = classifyDelivery(delivery, now);
  if (![deliveryStatus.AT_RISK, deliveryStatus.OVERDUE, deliveryStatus.LATE_DELIVERED].includes(status)) {
    return null;
  }

  const severity = status === deliveryStatus.OVERDUE || status === deliveryStatus.LATE_DELIVERED
    ? 'Crítico'
    : 'Alto';

  return {
    id: `ENTREGA-${delivery.id}`,
    title: `Entrega ${delivery.orderId} — ${status.toLowerCase()}`,
    category: 'Logística',
    severity,
    status: 'Aberto',
    source: `Pedido ${delivery.orderId}`,
    deliveryStatus: status,
  };
}

export function filterDeliveries(deliveries, status = 'Todas') {
  return status === 'Todas'
    ? deliveries
    : deliveries.filter(delivery => delivery.status === status);
}
