/** Platzhalter, bis der endgültige Spruch feststeht. */
export const SPRUCH = 'Endlich macht’s Klick.';

/** false: Einstieg ohne Name und PIN, jeder Browser bekommt sein eigenes Gastkonto. true: Anmeldung wie zuvor. */
export const MIT_ANMELDUNG: boolean = false;

/** Vorname für Sumis Ansprache. Gastkonten heißen „Gast 123456“ und werden nicht mit Namen angesprochen. */
export const rufname = (name: string) => (/^Gast \d{6}$/.test(name) ? '' : name.split(' ')[0]);
