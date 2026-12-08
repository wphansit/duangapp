import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <p className="text-sm text-gold">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-cream">ไม่พบหน้านี้</h1>
      <p className="mt-3 text-mist">ทางที่คุณเปิดยังไม่มีในดวงแอป</p>
      <Link href="/" className="mt-6 rounded-full bg-gold px-5 py-3 font-semibold text-night">
        กลับหน้าแรก
      </Link>
    </div>
  );
}
