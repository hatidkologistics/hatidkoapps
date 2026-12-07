import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bike, BookOpen, CheckCircle2, RotateCcw, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const demoSteps = [
  { title: "Gumawa ng account", body: "Buksan ang Sign in → Create account. Ilagay ang pangalan, email at sariling password; basahin at tanggapin ang Terms at Privacy Policy. Buksan ang confirmation email, pagkatapos ay mag-sign in.", example: "Halimbawa: Ana Reyes — customer na magpapadala ng parcel." },
  { title: "Suriin ang verification", body: "Sa Pitaka & Profile, tingnan ang Account Verification. Sa verification checklist, piliin ang Customer, uri ng sasakyan para sa Rider, o Seller. Basahin ang hinihinging dokumento at privacy consent.", example: "Para sa COD customer: verified mobile, live selfie at valid ID ang checklist." },
  { title: "Ihanda ang booking", body: "Sa Hatid Express, piliin ang Parcel Delivery. Ilagay ang pickup, pangalan at address ng tatanggap, contact at notes. Piliin ang sasakyan at Wallet o COD, pagkatapos ay Review delivery.", example: "Halimbawa lamang: Quezon City → Makati; isang parcel; Motorcycle; Wallet." },
  { title: "Ihatid nang maingat", body: "Ang inaasahang rider flow ay: suriin ang booking → tanggapin → kunin ang parcel → ihatid → kumpirmahin sa tatanggap. Sa kasalukuyan, wala pang booking acceptance at delivery update controls sa Deliveries page.", example: "Hindi katumbas ng proof of delivery ang pagpindot lamang ng isang button." },
  { title: "Maglista sa Mart", body: "Bilang approved Seller, buksan ang tindahan. Ilagay ang Product name, detalye, larawan, Description, Category, Price at Stock. Maaaring magpagawa ng draft sa AI; suriin muna bago pindutin ang List product.", example: "Halimbawa: Homemade banana bread → Food & Drinks. Ang pag-save ay tunay na listing, hindi demo." },
] as const;

function Steps({ items }: { items: readonly string[] }) {
  return <ol className="space-y-4">{items.map((item, index) => <li key={item} className="flex items-start gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-primary" aria-hidden="true">{index + 1}</span><p className="min-w-0 pt-0.5 text-sm leading-6">{item}</p></li>)}</ol>;
}

function Destination({ to, children, onClose }: { to: "/" | "/auth" | "/profile" | "/recruitment" | "/deliveries" | "/seller" | "/mart"; children: string; onClose: () => void }) {
  return <Button asChild className="mt-5 w-full sm:w-auto" onClick={onClose}><Link to={to}>{children}<ArrowRight aria-hidden="true" /></Link></Button>;
}

export function HowToUse({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState(0);
  const current = demoSteps[step] ?? demoSteps[0];
  const close = () => onOpenChange(false);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-2xl gap-3 overflow-y-auto rounded-lg p-4 sm:p-6">
      <DialogTitle className="flex items-center gap-2 pr-6 leading-6"><BookOpen className="shrink-0 text-primary" aria-hidden="true" />How to Use / Gabay</DialogTitle>
      <DialogDescription>HATIDKOAPPS · Mula pagrehistro hanggang paghatid at paglista ng produkto.</DialogDescription>
      <Tabs defaultValue="demo" className="min-w-0">
        <TabsList aria-label="Mga paksa ng gabay" className="mb-4 grid h-auto w-full grid-cols-3 gap-1">
          <TabsTrigger value="demo">Demo</TabsTrigger><TabsTrigger value="kyc">KYC</TabsTrigger><TabsTrigger value="booking">Booking</TabsTrigger><TabsTrigger value="delivery">Delivery</TabsTrigger><TabsTrigger value="mart">Mart</TabsTrigger><TabsTrigger value="monskie">Monskie</TabsTrigger>
        </TabsList>
        <TabsContent value="demo" className="space-y-4">
          <p className="notice"><strong>Demo lang — walang totoong transaksiyon.</strong> Ang Susunod at Bumalik ay nagpapalit lamang ng gabay. Ang mga link sa ibang paksa ay magbubukas ng aktuwal na pahina; ang pag-confirm o pag-save roon ay hindi demo.</p>
          <div className="flex items-center justify-between text-xs text-muted-foreground"><span>Hakbang {step + 1} sa {demoSteps.length}</span><span>Account → KYC → Booking → Delivery → Mart</span></div>
          <div className="flex gap-1" aria-hidden="true">{demoSteps.map((item, index) => <span key={item.title} className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-primary" : "bg-muted"}`} />)}</div>
          <div aria-live="polite" aria-atomic="true" className="min-h-56 sm:min-h-44">
            <h2 className="mb-3 text-lg font-bold">{current.title}</h2><p className="text-sm leading-6">{current.body}</p><p className="mt-4 border-l-2 border-primary pl-3 text-sm leading-6 text-muted-foreground">{current.example}</p>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft />Bumalik</Button>
            {step < demoSteps.length - 1 ? <Button onClick={() => setStep((value) => Math.min(demoSteps.length - 1, value + 1))}>Susunod<ArrowRight /></Button> : <Button onClick={() => setStep(0)}><RotateCcw />Ulitin ang demo</Button>}
          </div>
        </TabsContent>
        <TabsContent value="kyc">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><ShieldCheck className="text-primary" />Account at KYC</h2>
          <Steps items={[
            "Mag-create ng account at kumpirmahin ang email. Huwag ibahagi ang password, OTP o confirmation link.",
            "Buksan ang Pitaka & Profile → Account Verification. Tingnan ang status bago mag-book o magbenta.",
            "Buksan ang verification checklist at piliin ang role. Customer: verified mobile at live selfie; valid ID para sa COD. Seller: government ID, barangay clearance o store/DTI information, at live selfie.",
            "Rider na Motorcycle/Car: driver's license, OR/CR, clearance, vehicle photo, live selfie at signed agreement. Bicycle/E-Bike: valid ID, clearance o proof of residence, vehicle photo, live selfie at signed agreement.",
            "Basahin ang Privacy Policy at consent. Sa kumpletong submission flow, susuriin ng management ang Rider/Seller requirements; hindi sapat ang pagrehistro para magkaroon agad ng access.",
            "Tingnan ang status: Hindi pa verified, Naghihintay ng review, Verified, o Hindi naaprubahan. Para sa hold/restriction, buksan ang Account status & investigation o customer support.",
          ]} />
          <p className="notice mt-5"><strong>Kasalukuyang limitasyon:</strong> checklist at consent pa lamang ang verification page; wala pang selfie/document upload at submission form doon. Hindi nagsusumite ng KYC ang pag-check ng consent o pag-sign in. Huwag ipadala ang ID sa pampublikong chat; magtanong sa customer support para sa susunod na hakbang.</p>
          <Destination to="/recruitment" onClose={close}>Tingnan ang requirements</Destination>
        </TabsContent>
        <TabsContent value="booking">
          <h2 className="mb-4 text-lg font-bold">Mag-book bilang Customer</h2>
          <Steps items={[
            "Mag-sign in at suriin ang verification at Pitaka. Para sa COD, kailangan ang verified identity.",
            "Sa Hatid Express, piliin ang Parcel Delivery, Food Delivery, Pabili & Errands o Multi-stop.",
            "Ilagay ang kumpletong pickup address. Sa bawat drop-off, ilagay ang pangalan at address; idagdag ang mobile at item notes kung kailangan.",
            "Piliin ang sasakyan at Wallet o COD. Para sa maraming tatanggap, piliin ang Multi-stop at Add drop-off.",
            "Pindutin ang Review delivery. Suriin ang lahat ng address, payment at tantiya ng pamasahe; gamitin ang Edit details kung may mali.",
            "Pindutin lamang ang Confirm delivery kung handa sa tunay na booking. Hintayin ang kumpirmasyon; kung may error, hindi iyon patunay ng matagumpay na booking.",
          ]} />
          <p className="notice mt-5">Tantiya lamang ang unang presyo. Hindi pa ipinapakita sa Deliveries page ang aktuwal na tracking/history. Huwag umasa sa live ETA doon; gamitin ang customer support para sa booking concern.</p>
          <Destination to="/" onClose={close}>Buksan ang Hatid Express</Destination>
        </TabsContent>
        <TabsContent value="delivery">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Bike className="text-primary" />Gabay para sa Rider</h2>
          <Steps items={[
            "Kumpirmahin ang email, kumpletuhin ang role-specific requirements at hintayin ang Rider approval. Tingnan ang Account Verification sa profile.",
            "Sa account menu, piliin ang Rider kung nasa approved roles mo ito. Ang pagpili ng role ay hindi kapalit ng management approval.",
            "Sa inaasahang delivery workflow, suriin muna ang pickup, drop-offs, item notes at payment bago tumanggap ng booking.",
            "Sa pickup, tiyaking tama ang parcel at tatanggap. I-coordinate ang pagkuha at paghatid; ingatan ang personal na impormasyon.",
            "Ihatid sa tamang tatanggap at kumuha ng kinakailangang kumpirmasyon/proof ayon sa patakaran. Huwag markahang delivered ang hindi pa naihahatid.",
          ]} />
          <p className="notice mt-5"><strong>Hindi pa available sa pahina:</strong> acceptance ng trabaho, pickup/delivery status updates at proof upload. Ang Deliveries screen ay kasalukuyang paunang pahina lamang, hindi pa gumaganang rider dispatch. Hindi nag-a-activate ng trabaho ang demo.</p>
          <Destination to="/profile" onClose={close}>Suriin ang Rider status</Destination>
        </TabsContent>
        <TabsContent value="mart">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Store className="text-primary" />Magbenta sa Hatid Mart</h2>
          <Steps items={[
            "Mag-sign in gamit ang account na may approved Seller role. Buksan ang Hatid Mart store mula sa profile o sa link sa ibaba.",
            "Sa Add a product, ilagay ang Product name at mga detalye tulad ng sangkap, laki, kulay o kondisyon.",
            "Mag-upload ng malinaw na Product photo. Opsyonal ang larawan, pero makatutulong ito sa mamimili; gumamit ng JPG, PNG o WebP.",
            "Pindutin ang Write description with AI kung gusto ng mungkahing Description at Category. Basahin, itama at i-edit ang draft; hindi awtomatikong nai-publish ang AI output.",
            "Piliin ang tamang Category, ilagay ang Price at Stock, at pindutin ang List product. Hintayin ang confirmation na listed na ang produkto.",
            "Tingnan ang Your products at Hatid Mart. Ang may stock na produkto ay lalabas sa angkop na bracket. Sa Remove, may confirmation bago alisin ang listing.",
          ]} />
          <div className="mt-5 border-t border-border pt-4"><h3 className="mb-2 text-sm font-bold">Mga bracket</h3><ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">{["Food & Drinks", "Groceries & Essentials", "Gadgets & Tech", "Fashion & Personal", "Home & Services", "Others"].map((name) => <li key={name} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-primary" />{name}</li>)}</ul></div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">Paglista ng produkto ang available ngayon; hindi pa kumpleto ang Mart checkout at incoming-order workflow. Hindi garantiya ng benta ang pagkaka-publish ng listing.</p>
          <Destination to="/seller" onClose={close}>Buksan ang tindahan</Destination>
          <Button variant="outline" className="mt-3 w-full sm:ml-3 sm:w-auto" asChild onClick={close}><Link to="/mart">Tingnan ang Mart</Link></Button>
        </TabsContent>
        <TabsContent value="monskie">
          <h2 className="mb-3 text-lg font-bold">Gabay para kay Monskie</h2>
          <p className="mb-5 break-all text-sm font-semibold text-primary">monskiealala@gmail.com</p>
          <Steps items={[
            "Mag-sign in gamit ang sariling password ng monskiealala@gmail.com. Kung bagong account, kumpirmahin muna ang email.",
            "Pagkatapos makumpirma ang email, ang account na ito ay KYC-exempt at approved bilang Customer, Rider at Seller; walang selfie o requirements upload na kailangan.",
            "Sa Pitaka & Profile, hanapin ang KYC Exempt & Verified Account at ang Customer, Rider at Seller labels. Ang ipinapakitang status ay mula sa protected account record, hindi mula sa demo.",
            "Para sa Customer, buksan ang Hatid Express. Para sa Seller, buksan ang Hatid Mart store at maglista ng produkto. Para sa Rider, suriin ang role sa account menu; ang delivery controls ay hindi pa available gaya ng nakasaad sa Delivery tab.",
            "Kung hindi lumabas ang exemption o Seller access matapos makumpirma ang email, mag-sign out at mag-sign in muli; kung hindi pa rin tama, makipag-ugnayan sa customer support. Huwag mag-upload ng ID para lamang lampasan ang mali o hindi pa updated na status.",
          ]} />
          <p className="notice mt-5">Ang exemption ay para lamang sa account na ito; hindi nito binabago ang KYC requirements ng ibang users. Ang totoong booking, listing at wallet transaction ay hindi demo. Hiwalay at hindi naililipat ang reward wallet.</p>
          <Destination to="/profile" onClose={close}>Buksan ang Pitaka & Profile</Destination>
        </TabsContent>
      </Tabs>
    </DialogContent>
  </Dialog>;
}