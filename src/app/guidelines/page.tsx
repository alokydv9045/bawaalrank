import type { Metadata } from "next";
import { Laugh, ShieldAlert, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { FUN_POLICY_HINDI } from "@/features/terms/data/catalog";

export const metadata: Metadata = {
  title: "कंटेंट नीति और नियम — केवल मनोरंजन के लिए",
  description: FUN_POLICY_HINDI.summary,
  alternates: { canonical: "/guidelines" },
};

export default function GuidelinesPage() {
  return (
    <PageShell>
      <div className="max-w-3xl mx-auto bawaal-card rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#F59E0B] border border-[#09090B] text-[#09090B]">
            <Laugh className="w-3.5 h-3.5" />
            {FUN_POLICY_HINDI.badge}
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#09090B]">
            {FUN_POLICY_HINDI.title}
          </h1>
          <p className="text-sm text-[#27272A] leading-relaxed">{FUN_POLICY_HINDI.summary}</p>
        </div>

        <div className="p-5 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B] space-y-3">
          <h2 className="font-display text-lg font-extrabold text-[#09090B] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#B45309]" />
            मुख्य नियम (हिन्दी में)
          </h2>
          <ul className="text-sm text-[#09090B] space-y-2 list-disc list-inside">
            {FUN_POLICY_HINDI.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white border-2 border-[#09090B] space-y-2">
            <h3 className="font-display text-lg font-extrabold text-[#09090B]">क्या मान्य है</h3>
            <ul className="text-sm text-[#27272A] space-y-1 list-disc list-inside">
              <li>मज़ाकिया क्षेत्रीय स्लैंग और मुहावरे</li>
              <li>भौकाल, स्वैग और देसी तंज</li>
              <li>18+ मोड में आम बोलचाल की कड़क शब्दावली</li>
              <li>देवनागरी और रोमन दोनों वर्तनी</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#FEE2E2] border-2 border-[#09090B] space-y-2">
            <h3 className="font-display text-lg font-extrabold text-[#09090B] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
              सख़्त पाबंदी (Zero Tolerance)
            </h3>
            <ul className="text-sm text-[#27272A] space-y-1 list-disc list-inside">
              <li>जाति, धर्म या समुदाय पर अपमानजनक शब्द</li>
              <li>किसी असली व्यक्ति पर निशाना या धमकी</li>
              <li>फ़ोन नंबर, पता या निजी जानकारी (Doxxing)</li>
              <li>बॉट स्पैम या नक़ली वोटिंग</li>
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
