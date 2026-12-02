import { getLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";

type Locale = "ru" | "uz";
type Section = { title: string; paragraphs?: string[]; items?: string[] };
type Doc = { title: string; subtitle: string; sections: Section[] };

const SITE = "neyroport.uz";
const EMAIL = "office@neyroport.uz";
const PHONES = [
  { label: "+998 90 952 29 99", tel: "+998909522999" },
  { label: "+998 90 914 34 42", tel: "+998909143442" },
];
const LAW_RU = "Закон Республики Узбекистан № ЗРУ-547 «О персональных данных»";
const LAW_UZ = "Oʻzbekiston Respublikasining «Shaxsga doir maʼlumotlar toʻgʻrisida»gi ZRU-547-son Qonuni";

const DOCS: Record<Locale, Record<"privacy" | "terms", Doc>> = {
  ru: {
    privacy: {
      title: "Политика конфиденциальности",
      subtitle: `Как сайт ${SITE} обрабатывает и защищает персональные данные посетителей.`,
      sections: [
        {
          title: "1. Общие положения",
          paragraphs: [
            `Настоящая политика определяет порядок обработки персональных данных посетителей сайта ${SITE} (далее — «Сайт»). Сайт принадлежит официальному дилеру аппарата транслингвальной нейростимуляции «НейроПорт» в Республике Узбекистан (далее — «Дилер», «мы»).`,
            `Обработка данных осуществляется в соответствии с законодательством Республики Узбекистан, включая ${LAW_RU}.`,
            "Оставляя заявку на Сайте, вы подтверждаете, что ознакомились с настоящей политикой и согласны с её условиями.",
          ],
        },
        {
          title: "2. Какие данные мы собираем",
          items: [
            "имя, номер телефона и адрес электронной почты, которые вы указываете в форме заявки;",
            "текст вашего сообщения или вопроса;",
            "технические данные, необходимые для работы и защиты Сайта от спама (например, IP-адрес, тип браузера, дата и время обращения).",
          ],
        },
        {
          title: "3. Цели обработки",
          items: [
            "связаться с вами по вашей заявке и ответить на вопросы о приборе «НейроПорт»;",
            "подобрать комплектацию, рассказать об условиях покупки, аренды и доставки в Узбекистане;",
            "обеспечить безопасность и бесперебойную работу Сайта.",
          ],
        },
        {
          title: "4. Согласие и основание обработки",
          paragraphs: [
            "Данные обрабатываются только с вашего согласия, которое вы выражаете, отметив соответствующий флажок в форме заявки. Вы можете отозвать согласие в любой момент, написав нам на адрес, указанный ниже.",
          ],
        },
        {
          title: "5. Передача данных третьим лицам",
          paragraphs: [
            "Мы не продаём и не передаём ваши персональные данные третьим лицам, за исключением случаев, когда это необходимо для выполнения вашей заявки (например, для доставки или сервисного обслуживания) либо прямо требуется законодательством Республики Узбекистан.",
          ],
        },
        {
          title: "6. Хранение и защита",
          paragraphs: [
            "Мы принимаем организационные и технические меры для защиты данных от несанкционированного доступа, изменения и распространения. Данные хранятся не дольше, чем это необходимо для целей обработки, либо до отзыва вашего согласия.",
          ],
        },
        {
          title: "7. Ваши права",
          paragraphs: [
            "Вы вправе получить сведения о том, какие ваши данные мы обрабатываем, требовать их уточнения, блокирования или удаления, а также отозвать согласие на обработку.",
          ],
        },
        {
          title: "8. Изменения политики",
          paragraphs: [
            "Мы можем обновлять настоящую политику. Актуальная редакция всегда доступна на этой странице.",
          ],
        },
      ],
    },
    terms: {
      title: "Пользовательское соглашение",
      subtitle: `Условия использования сайта ${SITE}.`,
      sections: [
        {
          title: "1. Общие положения",
          paragraphs: [
            `Сайт ${SITE} — информационный ресурс официального дилера аппарата «НейроПорт» в Республике Узбекистан. Используя Сайт, вы соглашаетесь с настоящими условиями.`,
            "Материалы Сайта носят информационный характер и не являются публичной офертой.",
          ],
        },
        {
          title: "2. О приборе и медицинская информация",
          paragraphs: [
            "Прибор «НейроПорт» производится ООО «Медицинские технологии будущего» (г. Санкт-Петербург). В Республике Узбекистан прибор зарегистрирован: регистрационное удостоверение № TT/X 08991/11/25 от 28.11.2025.",
            "Информация на Сайте не заменяет консультацию врача. Перед началом курса проконсультируйтесь со специалистом: у метода есть противопоказания и ограничения.",
          ],
        },
        {
          title: "3. Цены, заказ и доставка",
          paragraphs: [
            "Цены указываются в узбекских сумах и носят ориентировочный характер. Актуальную стоимость, комплектацию, условия аренды и доставки по Ташкенту и Узбекистану уточняйте у менеджера по телефонам и электронной почте ниже.",
            "Договор на покупку или аренду заключается отдельно в письменной форме.",
          ],
        },
        {
          title: "4. Заявки и персональные данные",
          paragraphs: [
            `Отправляя заявку, вы соглашаетесь на обработку персональных данных в соответствии с политикой конфиденциальности Сайта и ${LAW_RU}.`,
          ],
        },
        {
          title: "5. Интеллектуальная собственность",
          paragraphs: [
            "Тексты, изображения и другие материалы Сайта охраняются законодательством. Копирование и распространение допускаются только со ссылкой на Сайт или с письменного согласия правообладателя.",
          ],
        },
        {
          title: "6. Ограничение ответственности",
          paragraphs: [
            "Мы стараемся поддерживать информацию на Сайте актуальной, но не гарантируем отсутствие неточностей. Мы не несём ответственности за решения, принятые только на основании материалов Сайта без консультации врача.",
          ],
        },
        {
          title: "7. Применимое право",
          paragraphs: [
            "Отношения, связанные с использованием Сайта, регулируются законодательством Республики Узбекистан.",
          ],
        },
      ],
    },
  },
  uz: {
    privacy: {
      title: "Maxfiylik siyosati",
      subtitle: `${SITE} sayti tashrif buyuruvchilarning shaxsiy maʼlumotlarini qanday qayta ishlashi va himoya qilishi haqida.`,
      sections: [
        {
          title: "1. Umumiy qoidalar",
          paragraphs: [
            `Ushbu siyosat ${SITE} sayti (keyingi oʻrinlarda — «Sayt») tashrif buyuruvchilarining shaxsiy maʼlumotlarini qayta ishlash tartibini belgilaydi. Sayt «NeyroPort» translingval neyrostimulyatsiya apparatining Oʻzbekiston Respublikasidagi rasmiy dileriga (keyingi oʻrinlarda — «Diler», «biz») tegishli.`,
            `Maʼlumotlar Oʻzbekiston Respublikasi qonunchiligiga, jumladan ${LAW_UZ}ga muvofiq qayta ishlanadi.`,
            "Saytda soʻrov qoldirish orqali siz ushbu siyosat bilan tanishganingizni va uning shartlariga rozi ekaningizni tasdiqlaysiz.",
          ],
        },
        {
          title: "2. Qanday maʼlumotlarni yigʻamiz",
          items: [
            "soʻrov shaklida koʻrsatgan ismingiz, telefon raqamingiz va elektron pochta manzilingiz;",
            "xabaringiz yoki savolingiz matni;",
            "Saytning ishlashi va spamdan himoyalanishi uchun zarur texnik maʼlumotlar (masalan, IP-manzil, brauzer turi, murojaat sanasi va vaqti).",
          ],
        },
        {
          title: "3. Qayta ishlash maqsadlari",
          items: [
            "soʻrovingiz boʻyicha siz bilan bogʻlanish va «NeyroPort» apparati haqidagi savollarga javob berish;",
            "komplektatsiyani tanlash, Oʻzbekistonda xarid qilish, ijara va yetkazib berish shartlari haqida aytib berish;",
            "Saytning xavfsiz va uzluksiz ishlashini taʼminlash.",
          ],
        },
        {
          title: "4. Rozilik va qayta ishlash asosi",
          paragraphs: [
            "Maʼlumotlar faqat sizning roziligingiz bilan qayta ishlanadi: rozilikni soʻrov shaklidagi belgini qoʻyish orqali bildirasiz. Rozilikni istalgan vaqtda quyida koʻrsatilgan manzilga yozib qaytarib olishingiz mumkin.",
          ],
        },
        {
          title: "5. Maʼlumotlarni uchinchi shaxslarga berish",
          paragraphs: [
            "Biz shaxsiy maʼlumotlaringizni sotmaymiz va uchinchi shaxslarga bermaymiz, faqat soʻrovingizni bajarish uchun zarur boʻlgan hollarda (masalan, yetkazib berish yoki servis xizmati) yoki Oʻzbekiston Respublikasi qonunchiligi bevosita talab qilganda bundan mustasno.",
          ],
        },
        {
          title: "6. Saqlash va himoya",
          paragraphs: [
            "Maʼlumotlarni ruxsatsiz kirish, oʻzgartirish va tarqatishdan himoya qilish uchun tashkiliy va texnik choralar koʻramiz. Maʼlumotlar qayta ishlash maqsadlari uchun zarur muddatdan koʻp saqlanmaydi yoki rozilik qaytarib olinguncha saqlanadi.",
          ],
        },
        {
          title: "7. Sizning huquqlaringiz",
          paragraphs: [
            "Siz qaysi maʼlumotlaringiz qayta ishlanayotgani haqida maʼlumot olish, ularni aniqlashtirish, bloklash yoki oʻchirishni talab qilish, shuningdek qayta ishlashga rozilikni qaytarib olish huquqiga egasiz.",
          ],
        },
        {
          title: "8. Siyosatdagi oʻzgarishlar",
          paragraphs: [
            "Biz ushbu siyosatni yangilashimiz mumkin. Joriy tahrir doim shu sahifada mavjud.",
          ],
        },
      ],
    },
    terms: {
      title: "Foydalanuvchi shartnomasi",
      subtitle: `${SITE} saytidan foydalanish shartlari.`,
      sections: [
        {
          title: "1. Umumiy qoidalar",
          paragraphs: [
            `${SITE} sayti — «NeyroPort» apparatining Oʻzbekiston Respublikasidagi rasmiy dileriga tegishli axborot resursi. Saytdan foydalanib, siz ushbu shartlarga rozilik bildirasiz.`,
            "Sayt materiallari axborot xarakteriga ega va ommaviy oferta hisoblanmaydi.",
          ],
        },
        {
          title: "2. Apparat va tibbiy maʼlumotlar",
          paragraphs: [
            "«NeyroPort» apparatini ООО «Медицинские технологии будущего» (Sankt-Peterburg sh.) ishlab chiqaradi. Oʻzbekiston Respublikasida apparat roʻyxatdan oʻtgan: roʻyxatdan oʻtish guvohnomasi № TT/X 08991/11/25, 28.11.2025.",
            "Saytdagi maʼlumotlar shifokor maslahatini almashtirmaydi. Kursni boshlashdan oldin mutaxassis bilan maslahatlashing: usulning qarshi koʻrsatmalari va cheklovlari bor.",
          ],
        },
        {
          title: "3. Narxlar, buyurtma va yetkazib berish",
          paragraphs: [
            "Narxlar Oʻzbekiston soʻmida koʻrsatiladi va taxminiy xarakterga ega. Joriy narx, komplektatsiya, ijara va Toshkent hamda Oʻzbekiston boʻylab yetkazib berish shartlarini quyidagi telefon va elektron pochta orqali menejerdan aniqlang.",
            "Xarid yoki ijara shartnomasi alohida, yozma shaklda tuziladi.",
          ],
        },
        {
          title: "4. Soʻrovlar va shaxsiy maʼlumotlar",
          paragraphs: [
            `Soʻrov yuborib, siz shaxsiy maʼlumotlarni Saytning maxfiylik siyosatiga va ${LAW_UZ}ga muvofiq qayta ishlashga rozilik bildirasiz.`,
          ],
        },
        {
          title: "5. Intellektual mulk",
          paragraphs: [
            "Sayt matnlari, tasvirlari va boshqa materiallari qonun bilan himoyalangan. Nusxalash va tarqatish faqat Saytga havola bilan yoki huquq egasining yozma roziligi bilan mumkin.",
          ],
        },
        {
          title: "6. Javobgarlikni cheklash",
          paragraphs: [
            "Biz Saytdagi maʼlumotlarni dolzarb saqlashga harakat qilamiz, ammo noaniqliklar yoʻqligiga kafolat bermaymiz. Shifokor bilan maslahatlashmasdan faqat Sayt materiallari asosida qabul qilingan qarorlar uchun javobgar emasmiz.",
          ],
        },
        {
          title: "7. Qoʻllaniladigan huquq",
          paragraphs: [
            "Saytdan foydalanish bilan bogʻliq munosabatlar Oʻzbekiston Respublikasi qonunchiligi bilan tartibga solinadi.",
          ],
        },
      ],
    },
  },
};

const OTHER_DOC: Record<Locale, Record<"privacy" | "terms", string>> = {
  ru: { privacy: "Пользовательское соглашение", terms: "Политика конфиденциальности" },
  uz: { privacy: "Foydalanuvchi shartnomasi", terms: "Maxfiylik siyosati" },
};

const CONTACTS_TITLE: Record<Locale, string> = {
  ru: "Контакты дилера в Узбекистане",
  uz: "Dilerning Oʻzbekistondagi aloqa maʼlumotlari",
};

export async function LegalPageContent({
  kind,
}: {
  kind: "privacy" | "terms";
}) {
  const locale = ((await getLocale()) === "uz" ? "uz" : "ru") as Locale;
  const doc = DOCS[locale][kind];

  return (
    <>
      <PageHero title={doc.title} subtitle={doc.subtitle} />
      <section className="bg-[#ececea] py-12 sm:pb-20">
        <article className="container-np max-w-3xl space-y-7 rounded-[24px] border border-[var(--line)] bg-white p-7 text-sm leading-relaxed text-[var(--foreground)]/90">
          {doc.sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-lg font-medium text-[var(--foreground)]">{section.title}</h2>
              {section.paragraphs?.map((p) => (
                <p key={p} className="mt-2">
                  {p}
                </p>
              ))}
              {section.items ? (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <p>
            <a href={`/${locale}/${kind === "privacy" ? "terms" : "privacy"}`} className="underline">
              {OTHER_DOC[locale][kind]}
            </a>
            {" · "}
            <a href={`/${locale}/requisites`} className="underline">
              {locale === "uz" ? "Rekvizitlar" : "Реквизиты"}
            </a>
          </p>
          <section>
            <h2 className="mb-2 text-lg font-medium text-[var(--foreground)]">{CONTACTS_TITLE[locale]}</h2>
            <ul className="space-y-1">
              {PHONES.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`}>{p.label}</a>
                </li>
              ))}
              <li>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </li>
              <li>
                <a href={`https://${SITE}`}>{SITE}</a>
              </li>
            </ul>
          </section>
        </article>
      </section>
    </>
  );
}
