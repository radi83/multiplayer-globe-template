/**
 * Sitedeki tüm içerik.
 *
 * Görünüm ve metinler eski bskn.tr sitesinden (Claude Design, 59d204b7) alınmıştır.
 * Görev yılları, gemiler, sertifikalar ve üyelikler güncel CV'ye göre düzeltilmiştir
 * (public/cv/Murat_Can_Baskan_CV_EN.pdf). CV'de olmayan yeni bir iddia eklenmez.
 * Sayılar (yıl, görev, şirket, gemi tipi) bu listeden hesaplanır.
 */

export type Lang = "tr" | "en";
export type T = Record<Lang, string>;

export type VesselType = "tanker" | "bulk" | "capesize" | "roro" | "power" | "yard" | "shore";

export interface Post {
  id: string;
  /** Görünen yıl veya yıl aralığı, "2008–2010" gibi */
  years: string;
  type: VesselType;
  role: T;
  /** Şirket adı; boşsa gösterilmez */
  org: string;
  /** Kartta gösterilecek yerelleştirilmiş şirket/rol satırı. */
  orgLabel?: T;
  /** "Armatör & şirket" sayısında kullanılan anahtar. Adı bilinmeyen işveren için boş. */
  orgKey: string;
  /** Gemi adları veya çalışma yeri */
  ship: string;
  /** Kartta gösterilecek yerelleştirilmiş gemi/çalışma alanı satırı. */
  shipLabel?: T;
  /** Gemi/yer adı Türkçe bir ifadeyse "tr" (büyük harf dönüşümü için) */
  shipLang?: Lang;
  /** Kartın ön yüzündeki kısa özet */
  short: T;
  /** Kartın arka yüzündeki açıklama */
  long: T;
  tags: string[];
  /** public/img altındaki görsel */
  img?: string;
  current?: boolean;
  /** Yıl yerine gösterilen yerelleştirilmiş durum etiketi. */
  status?: T;
}

export const PERSON = {
  name: "Murat Can Başkan",
  phone: "+90 532 659 1923",
  email: "c@bskn.tr",
  site: "https://bskn.tr",
  projectSite: "https://bskn.net",
  cv: "cv/Murat_Can_Baskan_CV_EN.pdf",
};

export const TYPE_LABEL: Record<VesselType | "all", T> = {
  all: { tr: "Tümü", en: "All" },
  tanker: { tr: "Tanker", en: "Tanker" },
  bulk: { tr: "Dökme yük", en: "Bulk carrier" },
  capesize: { tr: "Capesize", en: "Capesize" },
  roro: { tr: "Ro-Ro", en: "Ro-Ro" },
  power: { tr: "Yüzer santral", en: "Powership" },
  yard: { tr: "Tersane", en: "Shipyard" },
  shore: { tr: "Kara / ofis", en: "Shore / office" },
};

export const FLEET_NAME: Record<Exclude<VesselType, "shore">, T> = {
  tanker: { tr: "Ürün & ham petrol tankeri", en: "Product & crude oil tanker" },
  bulk: { tr: "Dökme yük gemisi", en: "Bulk carrier" },
  capesize: { tr: "Capesize", en: "Capesize" },
  roro: { tr: "Ro-Ro", en: "Ro-Ro" },
  power: { tr: "Yüzer enerji santrali", en: "Powership" },
  yard: { tr: "Tersane & havuz", en: "Shipyard & drydock" },
};

const t = (tr: string, en: string): T => ({ tr, en });

/** Kronolojik sıra: en eski görev ilk sırada. */
export const CAREER: Post[] = [
  {
    id: "gansure",
    years: "2007",
    type: "tanker",
    role: t("3. Mühendis", "Third Engineer"),
    org: "Dünya Denizcilik",
    orgKey: "dunya",
    ship: "Gan Sure",
    short: t("FRAMO kargo pompaları, inert gaz sistemi, ISM hazırlığı.", "FRAMO cargo pumps, inert gas system, ISM preparation."),
    long: t(
      "Denizdeki ilk görev, bir ürün tankerinde. FRAMO hidrolik kargo pompa sistemi, inert gaz jeneratörü ve yardımcı makinelerin işletmesi; ISM denetimine hazırlık sürecinde ekiple birlikte çalışma.",
      "First seagoing post, on a product tanker. Operating the FRAMO hydraulic cargo pumping system, the inert gas generator and the auxiliaries; working with the team through ISM audit preparation.",
    ),
    tags: ["FRAMO", "İnert gaz", "ISM"],
    img: "gan-sure.webp",
  },
  {
    id: "cumhuriyet",
    years: "2008–2010",
    type: "tanker",
    role: t("4. Mühendis", "Fourth Engineer"),
    org: "Ditaş Denizcilik",
    orgKey: "ditas",
    ship: "Ditaş · Cumhuriyet · T Sevgi",
    short: t("Buhar türbini kargo pompası, kazan bakımı.", "Steam turbine cargo pumps, boiler maintenance."),
    long: t(
      "Ham petrol tankerlerinde iki yıllık dönem. Buhar türbini tahrikli kargo pompaları, kazanlar, inert gaz ve balast sistemlerinin işletmesi; termal yağ kazanı, şaft jeneratörü ve piç kontrollü pervane deneyimi.",
      "Two years on crude oil tankers: steam-turbine driven cargo pumps, boilers, inert-gas and ballast systems; experience with thermal-oil boilers, shaft generators and controllable-pitch propellers.",
    ),
    tags: ["Buhar türbini", "Ana kazan", "Kargo pompası"],
    img: "cumhuriyet.webp",
  },
  {
    id: "gandignity",
    years: "2011",
    type: "tanker",
    role: t("3. Mühendis", "Third Engineer"),
    org: "Dünya Denizcilik",
    orgKey: "dunya",
    ship: "Gan Dignity",
    short: t("Yeni yapım buhar türbini operasyonu.", "New-build steam turbine operation."),
    long: t(
      "Yeni inşa tankerin buhar türbini sisteminin devreye alınması ve garanti dönemi operasyonu; tersane teslim listesinin makine dairesi tarafındaki takibi.",
      "Commissioning the steam turbine system of a new-build tanker and running it through the guarantee period; following the yard’s delivery list on the engine-room side.",
    ),
    tags: ["Yeni inşa", "Buhar türbini", "Garanti dönemi"],
    img: "gan-dignity.webp",
  },
  {
    id: "gemak",
    years: "2012",
    type: "yard",
    role: t("Pervane / Şaft Mühendisi", "Propeller / Shaft Engineer"),
    org: "TGE",
    orgKey: "tge",
    ship: "Gemak Tersanesi", shipLang: "tr",
    short: t("Çift pervaneli gemide şaft ve pervane bakımı.", "Shaft and propeller work on a twin-screw vessel."),
    long: t(
      "Havuzlama sürecinde çift pervaneli, piç kontrollü gemilerde şaft bakımı; tersane iş programı, ekip koordinasyonu ve zaman planlaması. Karadan bakıldığında makine dairesinin nasıl göründüğünü öğreten dönem.",
      "Drydock period on twin-screw controllable-pitch vessels: shaft maintenance, yard scheduling, team coordination and time planning. The period that showed what the engine room looks like from the yard side.",
    ),
    tags: ["Havuzlama", "Şaft", "Pervane"],
    img: "gemak tam.jpg",
  },
  {
    id: "alfalaval",
    years: "2013",
    type: "shore",
    role: t("Servis Mühendisi", "Service Engineer"),
    org: "Alfa Laval",
    orgKey: "alfalaval",
    ship: "Saha servisi", shipLang: "tr",
    short: t("Gemi yardımcı makinelerinde saha servisi.", "Field service on marine auxiliaries."),
    long: t(
      "Gemi yardımcı makineleri ve kara tesisi ekipmanlarında saha servisi, bakım ve onarım. Farklı armatörlerin makine dairelerini tek bir üretici gözüyle görmek.",
      "Field service, maintenance and repair of marine auxiliary machinery and land-based equipment — seeing many owners’ engine rooms through one maker’s eyes.",
    ),
    tags: ["Separatör", "Devreye alma", "Arıza tespiti"],
    img: "alfa-laval.webp",
  },
  {
    id: "densa",
    years: "2013–2014",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Densa Denizcilik",
    orgKey: "densa",
    ship: "Densa Sea Lion · Densa Lion",
    short: t("Makine dairesi planlı bakım ve onarım süreçleri.", "Planned maintenance and repair in the engine room."),
    long: t(
      "Dökme yük filosunda ikinci mühendis: makine dairesinde ve güvertede bakım, onarım ve personel iş yönetimi.",
      "Second engineer in a bulk fleet: maintenance, repair and personnel-work management in the engine room and on deck.",
    ),
    tags: ["Planlı bakım", "Onarım", "İş yönetimi"],
    img: "densa-sea-lion.webp",
  },
  {
    id: "dfds",
    years: "2015–2016",
    type: "roro",
    role: t("2. Mühendis", "Second Engineer"),
    org: "DFDS",
    orgKey: "dfds",
    ship: "UN Marmara · UN Pendik · UN Atılım",
    short: t("Dört zamanlı ana makine, yoğun ro-ro hattı.", "Four-stroke main engines, dense ro-ro schedule."),
    long: t(
      "Çift dört zamanlı ana makineli ve piç kontrollü pervaneli Ro-Ro gemilerinde ikinci mühendis. Kısa liman aralıklarına sığan bakım planlaması ve manevra deneyimi.",
      "Second engineer on Ro-Ro vessels with twin four-stroke main engines and controllable-pitch propellers. Maintenance planned to fit short port windows; manoeuvring experience.",
    ),
    tags: ["Dört zamanlı", "Piç kontrollü pervane", "Hat operasyonu"],
    img: "dfds.webp",
  },
  {
    id: "karpower",
    years: "2017",
    type: "power",
    role: t("Bakım Mühendisi", "Maintenance Engineer"),
    org: "Karpowership",
    orgKey: "karpower",
    ship: "Ayşegül Sultan · Osman Khan",
    short: t("Yüzer enerji santralinde jeneratör bakımı.", "Generator maintenance on a floating power plant."),
    long: t(
      "Wärtsilä V tipi jeneratör setleriyle donatılmış yüzer santrallerde planlı bakım, ekip liderliği, yedek parça koordinasyonu ve işletme. Gemi değil santral disiplini: süreklilik esas.",
      "Planned maintenance, team leadership, spare-parts coordination and operation of floating power plants with Wärtsilä V-type generator sets. Not a ship’s discipline but a power plant’s: continuity first.",
    ),
    tags: ["Wärtsilä", "Jeneratör", "Süreklilik"],
    img: "karpowership.webp",
  },
  {
    id: "seapioneer",
    years: "2018",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Ya-Sa Denizcilik",
    orgKey: "yasa",
    ship: "Sea Pioneer",
    short: t("Planlı bakım sistemi içinde ana makine bakımı.", "Main-engine maintenance within the PMS."),
    long: t(
      "Dökme yük gemisinde ikinci mühendis: planlı bakım sistemi kapsamında ana makine bakımlarının yürütülmesi.",
      "Second engineer on a bulk carrier: main-engine maintenance carried out within the planned-maintenance system.",
    ),
    tags: ["Ana makine", "Planlı bakım"],
    img: "yasa.webp",
  },
  {
    id: "saadetc",
    years: "2019",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "",
    orgKey: "",
    ship: "Saadet C",
    short: t("Vinçli dökme yük gemisinde ana makine ve vinç hidroliği.", "Main engine and crane hydraulics on a geared bulker."),
    long: t(
      "Dört güverte vinçli dökme yük gemisinde ana makine ve vinç hidrolik sistemlerinin bakımı.",
      "Main-engine and crane-hydraulic maintenance on a geared bulk carrier with four deck cranes.",
    ),
    tags: ["Vinç hidroliği", "Ana makine"],
  },
  {
    id: "forestpanama",
    years: "2019–2020",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Lider Denizcilik",
    orgKey: "lider",
    ship: "Forest Panama",
    short: t("Türk bayrağına geçiş, ISM prosedürleri, belge yenileme.", "Entry into the Turkish fleet, ISM procedures, documents."),
    long: t(
      "Geminin Türk ticaret filosuna girişine destek: devir teslim prosedürleri, belge yenileme ve ISM prosedürlerinin yeniden yapılandırılması.",
      "Supported the vessel’s entry into the Turkish merchant fleet: handover procedures, document renewal and reconstruction of the ISM procedures.",
    ),
    tags: ["Devir teslim", "ISM", "Belge yenileme"],
  },
  {
    id: "bskn",
    years: "2020",
    type: "shore",
    role: t("Kurucu", "Founder"),
    org: "Kendi girişimi",
    orgKey: "bskn",
    ship: "BSKN NET",
    short: t("Denizcilik yazılımları girişimi.", "Maritime software venture."),
    long: t(
      "Kullanıcı dostu denizcilik uygulamaları için pazar araştırması, rakip analizi ve ürün konumlandırma. Makine dairesinde tutulan kaydın karada işe yarar hale gelmesi üzerine kurulu bir fikir.",
      "Market research, competitor analysis and product positioning for user-friendly maritime applications — built on the idea that the record kept in the engine room should be useful ashore.",
    ),
    tags: ["Pazar araştırması", "Ürün konumlandırma"],
    img: "bskn-net.webp",
  },
  {
    id: "densay",
    years: "2021",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Densay Shipping",
    orgKey: "densay",
    ship: "SSI Providence · Hyundai",
    short: t("ME-B makineli yeni inşa geminin devralınması.", "Taking over an ME-B powered new-build."),
    long: t(
      "Hyundai tersanesinden teslim alınan yeni inşa gemide makine devir teslimi, şirket ISM prosedürlerinin gemide uygulanması, otomasyon ve PMS işletmesi.",
      "On a new-build delivered from the Hyundai shipyard: machinery handover, shipboard implementation of company ISM procedures, automation and PMS operations.",
    ),
    tags: ["ME-B", "Yeni inşa", "Otomasyon"],
    img: "ssi-providence.webp",
  },
  {
    id: "beks",
    years: "2022",
    type: "capesize",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Beks Denizcilik",
    orgKey: "beks",
    ship: "Beks Leo",
    short: t("Capesize devralımı, beş yıllık klas yenileme.", "Capesize takeover, five-year class renewal."),
    long: t(
      "2012 yapımı capesize dökme yük gemisinin devralınması; beş yıllık havuzlama dönemi, bakım, sertifikasyon, raporlama ve AMSA liman devleti denetimine hazırlık.",
      "Taking over a 2012-built capesize bulk carrier; coordinating the five-year dry-docking period, maintenance, certification, reporting and AMSA Port State preparation.",
    ),
    tags: ["Capesize", "Klas yenileme", "AMSA"],
    img: "beks-leo.webp",
  },
  {
    id: "nakkas",
    years: "2023",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Nakkaş Denizcilik",
    orgKey: "nakkas",
    ship: "Katya ATK",
    short: t("RightShip standartlarında operasyon iyileştirme.", "Operations lifted to RightShip standards."),
    long: t(
      "Türk bayraklı bir geminin işletme ve kondisyonunun RightShip çerçevesinde iyileştirilmesi.",
      "Improving the operation and condition of a Turkish-flagged vessel within the RightShip framework.",
    ),
    tags: ["RightShip", "Denetim", "İyileştirme"],
    img: "katya-atk.webp",
  },
  {
    id: "yasaneptune",
    years: "2024",
    type: "bulk",
    role: t("2. Mühendis", "Second Engineer"),
    org: "Ya-Sa Denizcilik",
    orgKey: "yasa",
    ship: "Yasa Neptune",
    short: t("ME-C makineli yeni inşa geminin teslim alınması.", "Delivery of an ME-C powered new-build."),
    long: t(
      "MAN B&W ME-C elektronik kontrollü ana makineli yeni inşa geminin Çinli tersane ekibinden teslim alınması ve filoya entegrasyonu.",
      "Taking delivery of a new-build with a MAN B&W ME-C electronically controlled main engine from the Chinese shipyard team, and integrating her into the fleet.",
    ),
    tags: ["ME-C", "Yeni inşa", "Teslim"],
    img: "yasa-neptune.webp",
  },
  {
    id: "chief",
    years: "2025–2026",
    type: "bulk",
    role: t("Baş Mühendis", "Chief Engineer"),
    org: "Denizcilik sektörü",
    orgKey: "",
    ship: "Türk bayrağı altında", shipLang: "tr",
    short: t("Makine dairesinin sevk ve idaresi.", "Command of the engine department."),
    long: t(
      "Ekip yönetimi, planlı bakım, yakıt ve yağ yönetimi, klas ve bayrak denetimleri — on dokuz yılın toplandığı yer.",
      "Team leadership, planned maintenance, fuel and lube management, class and flag inspections — where nineteen years come together.",
    ),
    tags: ["Ekip yönetimi", "Yakıt yönetimi", "Denetim"],
    img: "turkish-flag.webp",
    current: true,
  },
];

/**
 * 2020'deki BSKN NET/BMMS başlangıcının bugüne uzanan paralel kolu.
 * Normal görev sayıları ve deniz kariyeri istatistiklerine dahil edilmez.
 */
export const BMMS_CONTINUATION: Post = {
  id: "bmms-current",
  years: "",
  status: t("DEVAM EDİYOR", "ONGOING"),
  type: "shore",
  role: t("BMMS — Denizcilik Teknolojileri Girişimi", "BMMS — Maritime Technology Venture"),
  org: "BMMS",
  orgLabel: t("Kurucu · Denizcilik Teknolojileri Girişimcisi", "Founder · Maritime Technology Entrepreneur"),
  orgKey: "bskn",
  ship: "BMMS",
  shipLabel: t("Ar-Ge · Ürün doğrulama · Pilot hazırlığı", "R&D · Product validation · Pilot preparation"),
  short: t(
    "Ar-Ge, ürün doğrulama ve pilot hazırlığı; girişimcilik ve profesyonel kayıt süreçleriyle birlikte ilerliyor.",
    "R&D, product validation and pilot preparation continue alongside entrepreneurship and professional-registration programmes.",
  ),
  long: t(
    "Uzakyol Baş Mühendisliği ve gemi makineleri işletme tecrübesini kanıta dayalı mühendislik karar sistemlerine dönüştüren BMMS geliştiriliyor. İTÜ Çekirdek BİGG ve PRU ARISTTO Ön Kuluçka programlarına kabul edilen girişim, TÜBİTAK BİGG 1812 sürecinde ilerliyor. IMarEST üyeliği kapsamında IEng IMarEng profesyonel kayıt başvurusu resmî değerlendirme sürecindedir; ICP Paneli 20 Kasım 2026 için planlanmış olup sonraki aşama Professional Review Interview'dır.",
    "BMMS is being developed to transform Ocean-Going Chief Engineer and marine-engineering experience into evidence-based engineering decision systems. Accepted into İTÜ Çekirdek BİGG and PRU ARISTTO Pre-Incubation, the venture is progressing through the TÜBİTAK BİGG 1812 process. Alongside IMarEST membership, the IEng IMarEng professional-registration application is in formal assessment; the ICP Panel is scheduled for 20 November 2026, followed by the Professional Review Interview.",
  ),
  tags: ["TÜBİTAK BİGG 1812", "İTÜ Çekirdek BİGG", "PRU ARISTTO", "IMarEST · IEng IMarEng"],
  img: "bskn-net.webp",
  current: true,
};

export interface SkillItem {
  title: T;
  desc: T;
}

export interface SkillGroup {
  title: T;
  items: SkillItem[];
}

export const SKILLS: SkillGroup[] = [
  {
    title: t("Makine ve tersane", "Machinery & shipyard"),
    items: [
      {
        title: t("Gemi Makine Operasyonları", "Marine Engineering Operations"),
        desc: t(
          "Ana ve yardımcı makineler, kazanlar, yakıt–yağlama sistemleri, pompalar, kompresörler, soğutma ve HVAC dâhil makine dairesi operasyonlarının emniyetli ve verimli yönetimi. Kararlar; üretici limitleri, klas ve bayrak gereklilikleri, bakım verileri ve gerçek operasyon koşulları birlikte değerlendirilerek alınır.",
          "Safe and efficient management of engine-room operations, including propulsion, auxiliary machinery, boilers, fuel and lubrication systems, pumps, compressors, refrigeration and HVAC. Decisions are based on OEM limits, class and flag requirements, maintenance data and actual operating conditions.",
        ),
      },
      {
        title: t("Bakım, Arıza Analizi ve Güvenilirlik", "Maintenance, Troubleshooting & Reliability"),
        desc: t(
          "Bakım faaliyetlerinin ekipman kritikliğine göre önceliklendirilmesi; arızalarda semptom yerine kök nedene odaklanılması. Overhaul, tolerans kontrolü, kondisyon değerlendirmesi ve bakım sonrası doğrulama; üretici dokümantasyonu ve operasyonel trendler üzerinden yürütülür.",
          "Maintenance is prioritised according to equipment criticality, with troubleshooting focused on root cause rather than symptom correction. Overhaul, tolerance verification, condition assessment and post-maintenance validation are performed against OEM documentation and operational trends.",
        ),
      },
      {
        title: t("Ana ve Yardımcı Makine Overhaul Yönetimi", "Main & Auxiliary Machinery Overhaul Management"),
        desc: t(
          "Ana makine ve jeneratörlerin büyük bakımlarında söküm, ölçüm, parça değerlendirmesi, yenileme, montaj ve devreye alma süreçlerinin teknik yönetimi. Kritik komponentler üretici toleransları ve kayıtlı ölçümler üzerinden değerlendirilir.",
          "Technical management of major overhauls of main engines and generator sets, covering dismantling, measurement, component assessment, renewal, reassembly and recommissioning. Critical components are evaluated against OEM tolerances and recorded measurements.",
        ),
      },
      {
        title: t("Dry Dock ve Tersane Operasyonları", "Dry Dock & Shipyard Operations"),
        desc: t(
          "Dry dock kapsamının hazırlanması, iş paketlerinin yönetimi, tersane–servis–gemi koordinasyonu ve teslim süreçlerinin teknik kontrolü. Makine, boru, sea valve, shaft line ve klas survey işleri; süre, maliyet, kalite ve operasyonel risk birlikte gözetilerek yönetilir.",
          "Technical management of dry-dock scope, work packages, shipyard coordination, service providers and final handover. Machinery, piping, sea valves, shaft-line work and class survey items are controlled against schedule, cost, quality and operational risk.",
        ),
      },
      {
        title: t("Yeni İnşa ve Devreye Alma", "Newbuilding & Commissioning"),
        desc: t(
          "Yeni inşa gemilerde makine sistemlerinin teknik kontrolü, commissioning, harbour ve sea trial, performans testleri, punch list ve teslim öncesi doğrulama süreçlerinin yönetimi. Kabul kriteri yalnızca sistemin çalışması değil, tasarım amacı ve operasyonel güvenilirliğin sağlanmasıdır.",
          "Technical supervision of machinery systems on newbuild vessels, including commissioning, harbour and sea trials, performance testing, punch-list control and pre-delivery verification. Acceptance is based on design intent, compliance and operational reliability—not functionality alone.",
        ),
      },
    ],
  },
  {
    title: t("Yakıt, enerji ve tedarik", "Fuel, energy & supply"),
    items: [
      {
        title: t("Yakıt, Yağlama ve Bunker Yönetimi", "Fuel, Lubrication & Bunker Management"),
        desc: t(
          "Bunker operasyonları, yakıt transferi, tank yönetimi, purifier performansı ve viscosity–temperature kontrolünün teknik yönetimi. Yakıt analizleri; cat fines, sulphur, density, water, flash point ve compatibility gibi parametreler üzerinden makine güvenilirliği ve MARPOL uyumu açısından değerlendirilir.",
          "Technical management of bunkering, fuel transfer, tank operations, purifier performance and viscosity–temperature control. Fuel analysis is assessed for parameters such as catalytic fines, sulphur, density, water, flash point and compatibility to protect machinery reliability and MARPOL compliance.",
        ),
      },
      {
        title: t("Enerji Verimliliği ve Performans Yönetimi", "Energy Efficiency & Performance Management"),
        desc: t(
          "Ana makine yükü, özgül yakıt tüketimi, yardımcı güç ihtiyacı ve geminin operasyon profili üzerinden enerji performansının izlenmesi. Amaç; emniyet ve güvenilirlikten ödün vermeden yakıt tüketimini ve gereksiz enerji kayıplarını azaltmaktır.",
          "Monitoring of energy performance through main-engine load, specific fuel consumption, auxiliary power demand and vessel operating profile. The objective is to reduce fuel consumption and avoidable energy losses without compromising safety or reliability.",
        ),
      },
      {
        title: t("Emisyon ve Çevre Mevzuatı", "Emissions & Environmental Compliance"),
        desc: t(
          "MARPOL Annex VI, sulphur limitleri, NOx, EEXI ve CII gerekliliklerinin gemi operasyonlarına teknik entegrasyonu. SCR, scrubber ve fuel switching uygulamalarında operasyonel uygunluk, kayıt bütünlüğü ve ekipman performansı birlikte değerlendirilir.",
          "Technical integration of MARPOL Annex VI, sulphur limits, NOx requirements, EEXI and CII into vessel operations. SCR, scrubber and fuel-switching systems are evaluated through operational compliance, record integrity and equipment performance.",
        ),
      },
      {
        title: t("Teknik Satın Alma, Yedek Parça ve Bütçe", "Technical Procurement, Spares & Budget Management"),
        desc: t(
          "Yedek parça ve servis ihtiyaçlarının ekipman kritikliğine, bakım planına ve operasyonel riske göre yönetilmesi. Teknik teklifler; fiyatın yanında uygunluk, kalite, teslim süresi ve lifecycle etkisi üzerinden değerlendirilir.",
          "Management of spare-parts and service requirements according to equipment criticality, maintenance planning and operational risk. Technical proposals are assessed on suitability, quality, lead time and lifecycle impact—not price alone.",
        ),
      },
    ],
  },
  {
    title: t("Denetim ve yönetim", "Inspection & management"),
    items: [
      {
        title: t("Klas, Bayrak ve Denetim Hazırlığı", "Class, Flag & Inspection Readiness"),
        desc: t(
          "Klas, bayrak, PSC ve şirket denetimleri öncesinde makine sistemlerinin teknik hazırlığının sağlanması. Alarm, trip, emergency equipment ve kritik koruma fonksiyonları yalnızca kayıt üzerinden değil, gerçek fonksiyon ve kanıt üzerinden doğrulanır.",
          "Technical preparation of machinery systems for class, flag, PSC and internal inspections. Alarm, trip, emergency and critical protection functions are verified through actual functionality and supporting evidence, not documentation alone.",
        ),
      },
      {
        title: t("Emniyet Kritik Sistemler ve Risk Yönetimi", "Safety-Critical Systems & Risk Management"),
        desc: t(
          "Blackout, propulsion loss, flooding, fire ve machinery protection gibi yüksek etkili senaryolarda sistem bütünlüğünün korunmasına yönelik teknik yaklaşım. Emergency generator, fire pump, quick-closing valve, remote stop ve shutdown/interlock fonksiyonlarının güvenilirliği düzenli olarak doğrulanır.",
          "Engineering management of high-consequence scenarios including blackout, loss of propulsion, flooding, fire and machinery-protection events. Emergency generators, fire pumps, quick-closing valves, remote stops and shutdown/interlock functions are routinely verified for reliability.",
        ),
      },
      {
        title: t("Teknik Liderlik ve Makine Dairesi Yönetimi", "Technical Leadership & Engine-Room Management"),
        desc: t(
          "Çok uluslu makine personelinin görev, yetkinlik ve operasyonel risk temelinde yönetilmesi. Watchkeeping, permit-to-work, LOTO, bakım planlaması ve teknik eğitim süreçleri; emniyet kültürü ve ekipman güvenilirliğini birlikte geliştirecek şekilde yapılandırılır.",
          "Management of multinational engine-room teams based on responsibility, competence and operational risk. Watchkeeping, permit-to-work, LOTO, maintenance planning and technical training are structured to strengthen both safety culture and machinery reliability.",
        ),
      },
      {
        title: t("Denizcilik Teknolojileri ve Karar Destek Sistemleri", "Maritime Technology & Engineering Decision Support"),
        desc: t(
          "Regülasyon, üretici dokümantasyonu, klas kuralları, bakım kayıtları ve operasyonel kanıtların mühendislik karar destek sistemlerinde birleştirilmesi. Yapay zekânın rolü mühendislik kararını ikame etmek değil; kaynak izlenebilirliğini, kanıt kalitesini ve teknik inceleme hızını artırmaktır.",
          "Integration of regulations, OEM documentation, classification requirements, maintenance records and operational evidence into engineering decision-support systems. The role of AI is not to replace engineering judgement, but to improve traceability, evidence quality and technical review speed.",
        ),
      },
    ],
  },
];

export interface Credential {
  title: string | T;
  when: T;
  desc: T;
  /** public/uploads altındaki belge görseli; yoksa "Belgeyi gör" gösterilmez */
  img?: string;
}

export const CERTIFICATES: Credential[] = [
  {
    title: t("Türk Savunma Sanayii Ürün ve Platformları", "Turkish Defence Industry Products and Platforms"),
    when: t("BTK · Aralık 2026", "BTK · December 2026"),
    desc: t(
      "Bilgi Teknolojileri ve İletişim Kurumu tarafından düzenlenen çevrim içi eğitim. Katılım sertifikası, 20 Aralık 2026.",
      "Online training by Türkiye’s Information and Communication Technologies Authority. Certificate of participation, 20 December 2026.",
    ),
    img: "btk-turk-savunma-sanayii-20261220.webp",
  },
  {
    title: "Scope AI Solutions",
    when: t("OpenAI Academy · Aralık 2026", "OpenAI Academy · December 2026"),
    desc: t(
      "Yapay zekâ kullanım senaryolarını belirleme, önceliklendirme ve çözüm kapsamını tanımlama üzerine dijital rozet. Düzenlenme: 16 Aralık 2026. Geçerlilik sonu: 16 Haziran 2027.",
      "Digital badge for identifying and prioritising AI use cases and defining solution scope. Issued 16 December 2026. Expires 16 June 2027.",
    ),
    img: "openai-academy-scope-ai-solutions-20261216.webp",
  },
  {
    title: "Cyber Security 101",
    when: t("Mind Tools for Business · Ekim 2026", "Mind Tools for Business · October 2026"),
    desc: t(
      "Emerald Works tarafından verilen siber güvenlik eğitimi. 27 Ekim 2026 · Belge no 242864139.",
      "Cyber-security course by Emerald Works. 27 October 2026 · Certificate 242864139.",
    ),
    img: "cyber-security-101.webp",
  },
  {
    title: "Craft your 2026 CPD Plan",
    when: t("IMarEST · Ekim 2026", "IMarEST · October 2026"),
    desc: t("Sürekli Mesleki Gelişim (CPD) planlama eğitimi. 22 Ekim 2026.", "Continuing Professional Development planning. 22 October 2026."),
    img: "imarest-cpd-plan-2026.webp",
  },
  {
    title: "AI-Driven Solutions Across the Marine Industry",
    when: t("IMarEST · Ekim 2026", "IMarEST · October 2026"),
    desc: t("Denizcilik sektöründe yapay zekâ odaklı çözümler eğitimi. 19 Ekim 2026.", "AI-driven solutions across the marine industry. 19 October 2026."),
    img: "imarest-ai-marine-industry.webp",
  },
  {
    title: t("Mentor Belgesi", "Mentor Certificate"),
    when: t("PRU ARISTTO · Eylül 2026", "PRU ARISTTO · September 2026"),
    desc: t(
      "Piri Reis Üniversitesi PRU ARISTTO Mentor Gelişim Programı başarıyla tamamlandı. 21–25 Eylül 2026.",
      "Successfully completed Piri Reis University’s PRU ARISTTO Mentor Development Programme, 21–25 September 2026.",
    ),
    img: "pru-aristto-mentor-20260925.webp",
  },
  {
    title: "Türkiye’s Security Architecture in Our Century",
    when: t("Dış Politika Enstitüsü · Eylül 2026", "Foreign Policy Institute · September 2026"),
    desc: t("14 Eylül 2026. Belge no 26-2094.", "14 September 2026. Certificate no. 26-2094."),
    img: "dpe-security-architecture-20260914.png",
  },
  {
    title: "LSA & FFE Training",
    when: t("Delmar Academy · Ağustos 2026", "Delmar Academy · August 2026"),
    desc: t("Can kurtarma ve yangınla mücadele donanımı. Belge no DA-BST-M02-1034.", "Life-saving and fire-fighting equipment. Certificate DA-BST-M02-1034."),
    img: "delmar-lsa-ffe.webp",
  },
  {
    title: "YÖKDİL İngilizce",
    when: t("ÖSYM · Mayıs 2026", "ÖSYM · May 2026"),
    desc: t("Bakanlığın istediği puanla başarıyla geçildi.", "Passed with the score required by the ministry."),
    img: "yokdil.jpg",
  },
  {
    title: "Carbon Capture",
    when: t("GEMİMO · Haziran 2026", "GEMİMO · June 2026"),
    desc: t("Gemilerde karbon yakalama sistemleri sertifikası.", "Onboard carbon capture systems certificate."),
    img: "gemimo.png",
  },
  {
    title: "VLSFO Standartları",
    when: t("İlkfer Grup · Haziran 2026", "İlkfer Group · June 2026"),
    desc: t("Yakıtlarda standartlar ve uygulama eğitimi.", "Fuel standards and application training."),
    img: "ilkfer.jpg",
  },
  {
    title: "OPRC Introduction",
    when: t("IMO onaylı", "IMO approved"),
    desc: t("Oil Pollution Preparedness, Response and Cooperation.", "Oil Pollution Preparedness, Response and Cooperation."),
    img: "imo-oprc-introduction-20261031.jpg",
  },
  {
    title: "MARPOL Annex V",
    when: t("IMO onaylı", "IMO approved"),
    desc: t("Gemilerden kaynaklanan kirliliğin önlenmesi.", "Prevention of pollution from ships."),
    img: "imo-marpol-annex-v-20261031.jpg",
  },
  {
    title: "Gavarnör & OMD",
    when: t("GEMİMO / Tamay Corp.", "GEMİMO / Tamay Corp."),
    desc: t("Gavarnör arıza tespiti ve Oil Mist Detector kursu.", "Governor fault diagnosis and Oil Mist Detector course."),
    img: "gemimo.png",
  },
  {
    title: t("Şirket Oryantasyonu ve Gemi Emniyeti Eğitimi", "Company Orientation and Shipboard Safety Training"),
    when: t("Nakkaş Denizcilik · Nisan 2023", "Nakkaş Denizcilik · April 2023"),
    desc: t(
      "17–19 Nisan 2023. Kimyasal tanker emniyeti, CDI/SIRE denetimleri, risk değerlendirmesi ve kök neden analizi konularını kapsayan şirket eğitimi.",
      "17–19 April 2023. Company training covering chemical tanker safety, CDI/SIRE inspections, risk assessment and root cause analysis.",
    ),
    img: "nakkas-company-training-20230419.webp",
  },
];

export interface Membership {
  short: string;
  role: T;
  name: T;
  img?: string;
}

export const MEMBERSHIPS: Membership[] = [
  {
    short: "UYBM",
    role: t("Genel Kurul Üyesi", "General Assembly Member"),
    name: t("Uzakyol Baş Mühendisler Derneği", "Association of Ocean-Going Chief Engineers"),
    img: "uybm.png",
  },
  {
    short: "GEMİMO",
    role: t("Üye", "Member"),
    name: t("Gemi Makineleri İşletme Mühendisleri Odası · TMMOB", "Chamber of Marine Engineers · TMMOB"),
    img: "gemimo2.png",
  },
  {
    short: "DEFAMED",
    role: t("Üye", "Member"),
    name: t("İTÜ Denizcilik Fakültesi Mezunları Derneği", "ITU Maritime Faculty Alumni Association"),
    img: "defamed.jpg",
  },
  {
    short: "IMarEST",
    role: t("MIMarEST · IMarEng · 2026", "MIMarEST · IMarEng · 2026"),
    name: t(
      "Institute of Marine Engineering, Science & Technology · Pre-Member 2024",
      "Institute of Marine Engineering, Science & Technology · Pre-Member 2024",
    ),
    img: "imarest.jpg",
  },
];

/* ---------- Türetilen değerler ---------- */

const firstYear = (p: Post): number => Number(p.years.slice(0, 4));
const lastYear = (p: Post): number => Number(p.years.slice(-4));

export const START_YEAR = Math.min(...CAREER.map(firstYear));
export const END_YEAR = Math.max(...CAREER.map(lastYear));

export const STATS: { value: number; label: T }[] = [
  { value: END_YEAR - START_YEAR, label: t("Yıl sektörde", "Years in the field") },
  { value: CAREER.length, label: t("Görev", "Posts") },
  {
    value: new Set(CAREER.map((p) => p.orgKey).filter(Boolean)).size,
    label: t("Armatör & şirket", "Owners & companies"),
  },
  {
    value: new Set(CAREER.map((p) => p.type).filter((k) => k !== "shore")).size,
    label: t("Gemi tipi", "Vessel types"),
  },
];

/** Her tip için görev yılı aralığı (ör. "2013–2026") */
export function fleetRanges(): { type: Exclude<VesselType, "shore">; range: string }[] {
  const order: Exclude<VesselType, "shore">[] = ["tanker", "bulk", "capesize", "roro", "power", "yard"];
  const out: { type: Exclude<VesselType, "shore">; range: string }[] = [];
  for (const type of order) {
    const posts = CAREER.filter((p) => p.type === type);
    if (posts.length === 0) continue;
    const a = Math.min(...posts.map(firstYear));
    const b = Math.max(...posts.map(lastYear));
    out.push({ type, range: a === b ? String(a) : `${a}–${b}` });
  }
  return out;
}
