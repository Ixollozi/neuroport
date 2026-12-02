"use client";

import { useId, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useLang } from "@/components/LangProvider";
import { useLead } from "@/components/LeadModal";
import { PageHero } from "@/components/PageHero";
import { useCmsContent } from "@/components/CmsContentProvider";

type Bilingual = { ru: string; uz: string };
type FaqEntry = { id: string; q: Bilingual; a: Bilingual };

const PHONE_MAIN = { label: "+998 90 952 29 99", tel: "+998909522999" };
const EMAIL = "office@neyroport.uz";

const BUILT_IN_FAQ: FaqEntry[] = [
  {
    id: "what",
    q: {
      ru: "Что такое НейроПорт и как работает метод?",
      uz: "NeyroPort nima va usul qanday ishlaydi?",
    },
    a: {
      ru: "НейроПорт — прибор для транслингвальной нейростимуляции (ТЛНС). Слабые электрические импульсы подаются через языковую пластину на кончик языка и активируют нервные структуры, участвующие в восстановлении. Метод применяется в комплексной реабилитации вместе с занятиями и рекомендациями специалиста.",
      uz: "NeyroPort — translingval neyrostimulyatsiya (TLNS) apparati. Kuchsiz elektr impulslar til plastinasi orqali til uchiga beriladi va tiklanishda ishtirok etuvchi nerv tuzilmalarini faollashtiradi. Usul mutaxassisning mashgʻulotlari va tavsiyalari bilan birga kompleks reabilitatsiyada qoʻllaniladi.",
    },
  },
  {
    id: "price",
    q: {
      ru: "Сколько стоит НейроПорт в Узбекистане?",
      uz: "Oʻzbekistonda NeyroPort qancha turadi?",
    },
    a: {
      ru: "НейроПорт — 14,5 млн сум, НейроПорт Плюс — 16,5 млн сум. Цены указаны в узбекских сумах; актуальную стоимость и комплектацию уточняйте у менеджера.",
      uz: "NeyroPort — 14,5 mln soʻm, NeyroPort Plus — 16,5 mln soʻm. Narxlar Oʻzbekiston soʻmida koʻrsatilgan; joriy narx va komplektatsiyani menejerdan aniqlang.",
    },
  },
  {
    id: "delivery",
    q: {
      ru: "Есть ли доставка по Ташкенту и Узбекистану?",
      uz: "Toshkent va Oʻzbekiston boʻylab yetkazib berish bormi?",
    },
    a: {
      ru: "Да, мы организуем доставку по Ташкенту и в другие регионы Узбекистана. Сроки и стоимость зависят от города — уточните их у менеджера при оформлении заявки.",
      uz: "Ha, Toshkent shahri va Oʻzbekistonning boshqa hududlariga yetkazib berishni tashkil qilamiz. Muddat va narx shaharga bogʻliq — buyurtma rasmiylashtirishda menejerdan aniqlang.",
    },
  },
  {
    id: "registration",
    q: {
      ru: "Зарегистрирован ли прибор в Узбекистане?",
      uz: "Apparat Oʻzbekistonda roʻyxatdan oʻtganmi?",
    },
    a: {
      ru: "Да. В Республике Узбекистан действует регистрационное удостоверение № TT/X 08991/11/25 от 28.11.2025. Производитель — ООО «Медицинские технологии будущего» (г. Санкт-Петербург), продажу и сервис в Узбекистане осуществляет официальный дилер.",
      uz: "Ha. Oʻzbekiston Respublikasida roʻyxatdan oʻtish guvohnomasi № TT/X 08991/11/25, 28.11.2025 amal qiladi. Ishlab chiqaruvchi — ООО «Медицинские технологии будущего» (Sankt-Peterburg sh.), Oʻzbekistonda sotuv va servisni rasmiy diler amalga oshiradi.",
    },
  },
  {
    id: "session",
    q: {
      ru: "Как проходит сеанс и как пользоваться прибором?",
      uz: "Seans qanday oʻtadi va apparatdan qanday foydalaniladi?",
    },
    a: {
      ru: "Языковая пластина размещается на кончике языка, сеанс длится около 20 минут. Ощущения похожи на лёгкое покалывание. Протокол курса и интенсивность подбирает специалист, после инструкции занятия можно продолжать дома.",
      uz: "Til plastinasi til uchiga qoʻyiladi, seans taxminan 20 daqiqa davom etadi. His-tuygʻu engil chaqishga oʻxshaydi. Kurs protokoli va intensivligini mutaxassis tanlaydi, yoʻriqnomadan keyin mashgʻulotlarni uyda davom ettirish mumkin.",
    },
  },
  {
    id: "home",
    q: {
      ru: "Можно ли заниматься дома?",
      uz: "Uyda mashq qilish mumkinmi?",
    },
    a: {
      ru: "Да. Прибор компактный, после инструкции специалиста курс можно проводить дома по рекомендованному протоколу. Мы поможем с первым запуском и ответим на вопросы.",
      uz: "Ha. Apparat ixcham, mutaxassis yoʻriqnomasidan keyin kursni uyda tavsiya etilgan protokol boʻyicha oʻtkazish mumkin. Birinchi ishga tushirishda yordam beramiz va savollarga javob beramiz.",
    },
  },
  {
    id: "indications",
    q: {
      ru: "При каких состояниях применяется метод?",
      uz: "Usul qaysi holatlarda qoʻllaniladi?",
    },
    a: {
      ru: "ТЛНС применяют в реабилитации при последствиях инсульта, ДЦП, речевых и двигательных нарушениях, СДВГ и других состояниях — подробности в разделе «Заболевания». Показания в каждом случае определяет врач.",
      uz: "TLNS insult oqibatlari, BTsP, nutq va harakat buzilishlari, SDVG va boshqa holatlarda reabilitatsiyada qoʻllaniladi — batafsil «Kasalliklar» boʻlimida. Har bir holatda koʻrsatmalarni shifokor belgilaydi.",
    },
  },
  {
    id: "contraindications",
    q: {
      ru: "Есть ли противопоказания?",
      uz: "Qarshi koʻrsatmalar bormi?",
    },
    a: {
      ru: "Да. Перед началом курса необходима консультация врача: противопоказания определяет специалист, их перечень приведён в инструкции к прибору. Мы поможем сориентироваться, но не заменяем консультацию врача.",
      uz: "Ha. Kursni boshlashdan oldin shifokor maslahati zarur: qarshi koʻrsatmalarni mutaxassis belgilaydi, ularning roʻyxati apparat yoʻriqnomasida keltirilgan. Yoʻnaltirishda yordam beramiz, ammo shifokor maslahatini almashtirmaymiz.",
    },
  },
  {
    id: "rent",
    q: {
      ru: "Можно ли взять прибор в аренду?",
      uz: "Apparatni ijaraga olish mumkinmi?",
    },
    a: {
      ru: "Да, доступна аренда на курс. Стоимость и условия аренды уточняйте у менеджера или на странице «Аренда».",
      uz: "Ha, kurs uchun ijara mavjud. Ijara narxi va shartlarini menejerdan yoki «Ijara» sahifasidan aniqlang.",
    },
  },
  {
    id: "warranty",
    q: {
      ru: "Какая гарантия и сервис?",
      uz: "Kafolat va servis qanday?",
    },
    a: {
      ru: "Гарантийные условия и сервисное обслуживание в Узбекистане оформляются при покупке через официального дилера. Срок гарантии и порядок обращения уточните у менеджера и в договоре.",
      uz: "Kafolat shartlari va Oʻzbekistondagi servis xizmati rasmiy diler orqali xarid qilinganda rasmiylashtiriladi. Kafolat muddati va murojaat tartibini menejerdan va shartnomadan aniqlang.",
    },
  },
  {
    id: "order",
    q: {
      ru: "Как оформить заказ или получить консультацию?",
      uz: "Buyurtmani qanday rasmiylashtirish yoki maslahat olish mumkin?",
    },
    a: {
      ru: `Оставьте заявку на сайте, позвоните по номеру ${PHONE_MAIN.label} или напишите на ${EMAIL}. Менеджер свяжется с вами, ответит на вопросы и поможет с выбором комплектации.`,
      uz: `Saytda soʻrov qoldiring, ${PHONE_MAIN.label} raqamiga qoʻngʻiroq qiling yoki ${EMAIL} manziliga yozing. Menejer siz bilan bogʻlanadi, savollarga javob beradi va komplektatsiyani tanlashda yordam beradi.`,
    },
  },
];

const COPY = {
  ru: {
    subtitle: "Ответы на частые вопросы о приборе, ценах, доставке и применении в Узбекистане.",
    ctaTitle: "Не нашли ответ на свой вопрос?",
    ctaText: "Оставьте заявку — менеджер свяжется с вами и ответит на все вопросы.",
    ctaButton: "Задать вопрос специалисту",
  },
  uz: {
    subtitle: "Apparat, narxlar, yetkazib berish va Oʻzbekistonda qoʻllanilishi haqida koʻp beriladigan savollarga javoblar.",
    ctaTitle: "Savolingizga javob topmadingizmi?",
    ctaText: "Soʻrov qoldiring — menejer siz bilan bogʻlanadi va barcha savollarga javob beradi.",
    ctaButton: "Mutaxassisga savol berish",
  },
} as const;

export function FaqPageContent({ hideHero = false }: { hideHero?: boolean }) {
  const t = useTranslations("nav");
  const { locale } = useLang();
  const { openLead } = useLead();
  const { faq } = useCmsContent();
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);
  const copy = COPY[locale === "uz" ? "uz" : "ru"];

  const items = useMemo<FaqEntry[]>(() => {
    const fromDb = faq.filter((f) => f.published && !f.id.startsWith("fallback-"));
    return fromDb.length ? fromDb : BUILT_IN_FAQ;
  }, [faq]);

  return (
    <>
      {hideHero ? null : <PageHero title={t("faq")} subtitle={copy.subtitle} />}
      <section className="bg-[#ececea] py-12 sm:py-16">
        <div className="container-np max-w-3xl space-y-3">
          {items.map((item, i) => {
            const isOpen = open === i;
            const panelId = `${baseId}-panel-${i}`;
            const buttonId = `${baseId}-btn-${i}`;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-[22px] border border-[var(--line)] bg-white"
              >
                <h2 className="m-0 text-base font-medium">
                  <button
                    type="button"
                    id={buttonId}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-medium"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span>{item.q[locale]}</span>
                    <span className="text-xl text-[var(--muted)]" aria-hidden>
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h2>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="border-t border-[var(--line)] px-6 py-5 text-sm leading-relaxed text-[var(--foreground)]/85"
                  >
                    {item.a[locale]}
                  </div>
                ) : null}
              </div>
            );
          })}

          <div className="mt-6 rounded-[22px] border border-[var(--line)] bg-white px-6 py-6">
            <h2 className="m-0 text-lg font-medium">{copy.ctaTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{copy.ctaText}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-accent" onClick={openLead}>
                {copy.ctaButton}
              </button>
              <a href={`tel:${PHONE_MAIN.tel}`} className="btn-ghost">
                {PHONE_MAIN.label}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
