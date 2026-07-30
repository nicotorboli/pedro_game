/** Los cuatro palos de la baraja española. */
export const PALOS = ['oro', 'copa', 'espada', 'basto'] as const;

export type Palo = (typeof PALOS)[number];
