// What things are made of. Four channels: organic (orange), light mineral (green), metal (blue), forbidden (red). Units: per centimetre.
type D = [number, number, number, number]; const T: Record<string, D> = {
  cloth: [0.13, 0, 0, 0], leather: [0.45, 0, 0, 0], paper: [0.95, 0, 0, 0], plastic: [0.95, 0.12, 0, 0], rubber: [0.55, 0.35, 0, 0], skin: [0.2, 0, 0, 0], pill: [1.1, 0.25, 0, 0], liquid: [0.35, 0, 0, 0],
  bone: [0.25, 0.55, 0.5, 0], marrow: [-0.18, -0.38, -0.34, 0], glass: [0.1, 1.5, 0.15, 0], pcb: [0.3, 2.6, 0.3, 0], chip: [0, 1.2, 3.4, 0], cell: [0.25, 0.55, 1.1, 0],
  alu: [0, 0.9, 1.5, 0], steel: [0, 0.4, 5.5, 0], thinsteel: [0, 0.2, 2.4, 0], copper: [0, 1.2, 9, 0], brass: [0, 1.6, 5, 0], lead: [0, 0, 30, 0], wood: [0.3, 0, 0, 0], shell: [0.62, 0.06, 0, 0], foil: [0, 1.5, 3, 0], tin: [0, 0.22, 0.62, 0], page: [0.16, 0, 0, 0],
};
export const DEN: D[] = Object.values(T);
export const m = Object.fromEntries(Object.keys(T).map((k, i) => [k, i])) as Record<keyof typeof T & string, number>;
