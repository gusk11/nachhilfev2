import Link from 'next/link';
import { Freunde } from './Freunde';

export default function FreundeSeite() {
  return <div className="w-full max-w-2xl mx-auto flex flex-col gap-3">
    <Link href="/abi/heute" className="self-start py-2 text-[15px] font-semibold text-[#2f6f84]">← Zur Startseite</Link>
    <Freunde />
  </div>;
}
