import { MascotSay } from '@/app/components/Mascot';
import { Werbung } from '@/app/components/lernwelt/Teile';

export default function UebenSeite() {
  return (
    <>
      <MascotSay expression="idea" size={52}>
        Hier kommen bald nachgebaute Abi-Aufgaben aus Sachsen, getrennt nach ohne und mit Hilfsmitteln, jeweils mit Lösung Schritt für Schritt.
      </MascotSay>
      <Werbung klein text={<><b>Abi-Vorbereitung mit Plan?</b> In der Nachhilfe gehen wir die Aufgaben gemeinsam durch.</>} />
    </>
  );
}
