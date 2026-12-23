import type { Fach } from './themen';

// Kleine Formelsammlung zum Aufklappen bei Aufgaben mit Hilfsmitteln: nur, was dort gebraucht wird.
const t = String.raw;
export const TAFELWERK: Record<Fach, { titel: string; zeilen: [string, string][] }[]> = {
  chemie: [
    { titel: 'Größen', zeilen: [['Stoffmenge', t`$n = \frac{m}{M}$`], ['Konzentration', t`$c = \frac{n}{V}$`], ['pH-Wert', t`$\text{pH} = -\lg c(\text{H}_3\text{O}^+)$`], ['pH und pOH', t`$\text{pH} + \text{pOH} = 14$`]] },
    { titel: 'Molare Massen in g/mol', zeilen: [['H · C · N · O', '1,0 · 12,0 · 14,0 · 16,0'], ['Na · Mg · Al', '23,0 · 24,3 · 27,0'], ['P · S · Cl', '31,0 · 32,1 · 35,5'], ['K · Ca', '39,1 · 40,1']] },
    { titel: 'Säuren und Säurereste', zeilen: [['Salzsäure', t`$\text{HCl}$, Chlorid $\text{Cl}^-$`], ['Schwefelsäure', t`$\text{H}_2\text{SO}_4$, Sulfat $\text{SO}_4^{2-}$`], ['Salpetersäure', t`$\text{HNO}_3$, Nitrat $\text{NO}_3^-$`], ['Phosphorsäure', t`$\text{H}_3\text{PO}_4$, Phosphat $\text{PO}_4^{3-}$`], ['Essigsäure', t`$\text{CH}_3\text{COOH}$, Acetat $\text{CH}_3\text{COO}^-$`]] },
    { titel: 'Indikatoren (Umschlag)', zeilen: [['Methylorange', 'rot, pH 3,1 bis 4,4, gelb'], ['Bromthymolblau', 'gelb, pH 6,0 bis 7,6, blau'], ['Phenolphthalein', 'farblos, pH 8,2 bis 10,0, pink']] },
  ],
  mathe: [
    { titel: 'Gleichungen', zeilen: [['Lösungsformel', t`$x_{1,2} = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$`], ['Binome', t`$(a \pm b)^2 = a^2 \pm 2ab + b^2$`], ['', t`$(a+b)(a-b) = a^2 - b^2$`]] },
    { titel: 'Ableitungen', zeilen: [['Potenz', t`$(x^n)' = n \cdot x^{n-1}$`], ['e und ln', t`$(e^x)' = e^x,\ (\ln x)' = \frac{1}{x}$`], ['sin und cos', t`$(\sin x)' = \cos x,\ (\cos x)' = -\sin x$`], ['Produkt', t`$(uv)' = u'v + uv'$`], ['Quotient', t`$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$`], ['Kette', t`$(u(v(x)))' = u'(v(x)) \cdot v'(x)$`]] },
    { titel: 'Körper und Flächen', zeilen: [['Kreis', t`$A = \pi r^2,\ u = 2\pi r$`], ['Zylinder', t`$V = \pi r^2 h,\ O = 2\pi r^2 + 2\pi r h$`], ['Kegel', t`$V = \frac{1}{3}\pi r^2 h$`], ['Kugel', t`$V = \frac{4}{3}\pi r^3,\ O = 4\pi r^2$`]] },
  ],
};
