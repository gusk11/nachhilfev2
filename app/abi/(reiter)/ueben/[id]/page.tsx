import { AufgabeAnsicht } from './AufgabeAnsicht';

export default async function Seite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AufgabeAnsicht id={id} />;
}
