import Image from "next/image";

export default function VzdrzevanjeStran() {
  return (
    <div className="min-h-screen bg-[#f5f5f0] flex flex-col items-center justify-center p-6 text-center">
      <Image
        src="/klubis_logo_z_napisom.png"
        alt="Klubis"
        width={180}
        height={60}
        className="mb-10"
      />
      <h1 className="text-3xl font-bold text-slate-900 mb-3">
        Vzdrževalna dela
      </h1>
      <p className="text-lg text-slate-600 max-w-md">
        Platforma je trenutno nedosegljiva zaradi načrtovanih vzdrževalnih del.
        Nazaj bomo kmalu — hvala za razumevanje.
      </p>
    </div>
  );
}
