// Міні-серіал «Живий за документами мертвий» — серії 1–3 (HELPUA24, серії 05–07).
// Кожна серія починається з останнього кадру попередньої.
import React from "react";
import {
  Counsel,
  Cue,
  HandPhone,
  Impact,
  Iryna,
  LocationCard,
  NextPlate,
  Paper,
  PhoneFrame,
  PhoneScreen,
  Pop,
  SergiyPhoto,
  Shot,
  Soldier,
  Stamp,
  C,
  FONT,
} from "./kit";
import { Checklist, DoorScene, MilitaryId, Monitor, Notebook, OperatorWindow, SplitDocs, StreetWindow } from "./props";
import { EpisodeRunner, ShotFn, totalOf } from "./EpisodeRunner";

const SERGIY = "Сергій 🐺 †14.03";

/* ================================================================== */
/* СЕРІЯ 1 · «МЕНЕ ПОХОВАЛИ НА ПАПЕРІ»                                 */
/* ================================================================== */

export const EP1_SHOTS: ShotFn[] = [
  // 1. ХУК: живий тримає документ «ЗНИКЛИЙ БЕЗВІСТИ»
  { d: 96, render: (d) => (
    <Shot dur={d} bg="cnap" impact push={0.1}>
      <Soldier emotion="worried" y={-170} />
      <Paper x={250} y={880} w={580} rot={-4} title="ВИТЯГ · СТАТУС" rows={[{ t: "Дата: 14.03", delay: 0 }]}>
        <div style={{ height: 120 }} />
        <Stamp t="ЗНИКЛИЙ БЕЗВІСТИ" delay={6} size={40} right={30} bottom={24} />
      </Paper>
    </Shot>
  ) },
  // 2. ЦНАП, талон
  { d: 90, render: (d) => (
    <Shot dur={d} bg="cnap">
      <Soldier pose="talking" emotion="neutral" x={-250} scale={0.95} />
      <OperatorWindow />
      <LocationCard text="ЦНАП · 09:12" />
    </Shot>
  ) },
  // 3. Монітор оператора
  { d: 140, render: (d) => (
    <Shot dur={d} bg="cnap" impact push={0.08}>
      <Monitor title="РЕЄСТР ВІЙСЬКОВОСЛУЖБОВЦІВ" status="ЗНИКЛИЙ БЕЗВІСТИ" date="14.03" />
    </Shot>
  ) },
  // 4. Банк блокує картку
  { d: 110, render: (d) => (
    <Shot dur={d} bg="dark">
      <HandPhone>
        <PhoneScreen mode="bank" time="10:20" />
      </HandPhone>
    </Shot>
  ) },
  // 5. Флешбек: виписка зі шпиталю
  { d: 150, render: (d) => (
    <Shot dur={d} bg="hospital" push={0.07}>
      <LocationCard text="14.03 · ЕВАКУАЦІЯ" />
      <Paper x={110} y={360} w={860} rot={1.5} title="ВИПИСКА · ВІЙСЬКОВИЙ ШПИТАЛЬ" rows={[
        { t: "Надійшов: 14.03, 06:40", delay: 6 },
        { t: "Контузія. Перелом лівої руки.", delay: 16, hi: true },
        { t: "16.03 — реанімація", delay: 30 },
      ]}>
        <div style={{ height: 150 }} />
        <Stamp t="ДОСТАВЛЕНИЙ ЖИВИМ" delay={44} color="#1f8a4c" size={40} />
      </Paper>
    </Shot>
  ) },
  // 6. Офіс адвоката
  { d: 140, render: (d) => (
    <Shot dur={d} bg="office">
      <Soldier pose="talking" emotion="worried" x={-250} scale={0.95} />
      <Counsel x={170} scale={0.95} />
      <LocationCard text="ОФІС АДВОКАТА · 13:30" />
    </Shot>
  ) },
  // 7. Виписка про виплати
  { d: 150, render: (d) => (
    <Shot dur={d} bg="office" push={0.08}>
      <Paper x={90} y={300} w={900} rot={-1} title="ВИТЯГ ПРО ВИПЛАТИ" rows={[
        { t: "Березень ·· 20 100 ₴ ·· виплачено", delay: 4 },
        { t: "Квітень ···· 20 100 ₴ ·· виплачено", delay: 12 },
        { t: "Травень ···· 20 100 ₴ ·· виплачено", delay: 20 },
        { t: "Червень ···· 20 100 ₴ ·· виплачено", delay: 28 },
        { t: "Липень ····· 20 100 ₴ ·· виплачено", delay: 36 },
        { t: "Отримувач: ЧЛЕН СІМ'Ї", delay: 70, hi: true },
      ]} />
    </Shot>
  ) },
  // 8. «У мене немає сім'ї»
  { d: 120, render: (d) => (
    <Shot dur={d} bg="office" impact push={0.05} focusY="40%">
      <Soldier emotion="worried" pose="worried" scale={1.75} y={420} />
      <Impact text="ЧЛЕН СІМ'Ї?" y={240} color={C.red} size={90} />
    </Shot>
  ) },
  // 9. Рішення суду
  { d: 170, render: (d) => (
    <Shot dur={d} bg="office" push={0.09}>
      <Paper x={100} y={280} w={880} rot={1} title="РІШЕННЯ СУДУ" rows={[
        { t: "Встановити факт проживання однією сім'єю", delay: 6 },
        { t: "К. Ірини Олександрівни", delay: 24, hi: true },
        { t: "та військовослужбовця, зниклого безвісти", delay: 40 },
      ]}>
        <div style={{ height: 150 }} />
        <Stamp t="НАБРАЛО ЗАКОННОЇ СИЛИ" delay={60} size={32} />
      </Paper>
    </Shot>
  ) },
  // 10. «Я її ніколи не бачив»
  { d: 110, render: (d) => (
    <Shot dur={d} bg="office">
      <Soldier pose="talking" emotion="worried" x={-260} scale={1.05} />
      <Pop delay={4}>
        <div style={{ position: "absolute", left: 600, top: 380, width: 380, height: 470, background: "#f3eee4", padding: 18, transform: "rotate(5deg)", boxShadow: "0 30px 70px #000c" }}>
          <div style={{ width: "100%", height: 360, background: "linear-gradient(#5a5048,#221c18)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 200, color: "#ffffff55" }}>?</div>
          <div style={{ fontFamily: FONT, fontSize: 30, color: C.paperInk, textAlign: "center", marginTop: 20 }}>ІРИНА К.</div>
        </div>
      </Pop>
    </Shot>
  ) },
  // 11. Адвокат
  { d: 130, render: (d) => (
    <Shot dur={d} bg="office" push={0.06} focusY="35%">
      <Counsel scale={1.55} y={380} x={-40} />
    </Shot>
  ) },
  // 12. Телефон вібрує — пише «загиблий» Сергій
  { d: 180, render: (d) => (
    <Shot dur={d} bg="office" push={0.05}>
      <HandPhone buzz>
        <PhoneScreen mode="message" contact={SERGIY} text="Не шукай її." time="14:06" />
      </HandPhone>
    </Shot>
  ) },
  // 13. Кліфгенгер
  { d: 100, render: (d) => (
    <Shot dur={d} bg="dark" impact push={0.12}>
      <Impact text="НЕ ШУКАЙ ЇЇ." y={430} color={C.red} size={120} />
      <SergiyPhoto x={350} y={790} w={380} rot={-5} />
    </Shot>
  ) },
  { d: 90, render: () => <NextPlate label="ДАЛІ · СЕРІЯ 2" title="ПОВІДОМЛЕННЯ З ТОГО СВІТУ" /> },
];

export const EP1_CUES: Cue[] = [
  { s: 0, e: 96, t: "Мене оголосили зниклим безвісти. Чотирнадцятого березня." },
  { s: 96, e: 186, t: "А сьогодні я просто прийшов по довідку." },
  { s: 186, e: 268, t: "Видати не можу. За базою ви — зниклий безвісти.", who: "ОПЕРАТОРКА" },
  { s: 268, e: 326, t: "Він стояв перед нею. Живий." },
  { s: 326, e: 436, t: "За годину банк заблокував його картку. Підстава — той самий статус." },
  { s: 436, e: 516, t: "Але чотирнадцятого березня він не зник." },
  { s: 516, e: 586, t: "Його евакуювали з контузією." },
  { s: 586, e: 726, t: "Адвокат попросив одне: витяг про всі виплати на його ім'я." },
  { s: 726, e: 876, t: "Виплати йшли. Щомісяця. З березня. Але не йому." },
  { s: 876, e: 932, t: "Отримувач — член сім'ї." },
  { s: 932, e: 996, t: "У мене немає сім'ї.", who: "ВІЙСЬКОВИЙ" },
  { s: 996, e: 1166, t: "Тоді адвокат відкрив рішення суду. Жінку визнали його цивільною дружиною." },
  { s: 1166, e: 1276, t: "Я її ніколи в житті не бачив.", who: "ВІЙСЬКОВИЙ" },
  { s: 1276, e: 1406, t: "Хтось дуже старався, щоб ти залишився мертвим.", who: "АДВОКАТ" },
  { s: 1406, e: 1490, t: "І тут завібрував телефон." },
  { s: 1490, e: 1586, t: "Писав Сергій. Побратим, який загинув чотирнадцятого березня." },
  { s: 1586, e: 1686, t: "Не шукай її.", who: "СЕРГІЙ" },
];

/* ================================================================== */
/* СЕРІЯ 2 · «ПОВІДОМЛЕННЯ З ТОГО СВІТУ»                                */
/* ================================================================== */

export const EP2_SHOTS: ShotFn[] = [
  // 1. ХУК — той самий екран, яким закінчилась серія 1
  { d: 120, render: (d) => (
    <Shot dur={d} bg="office" impact push={0.1}>
      <HandPhone buzz>
        <PhoneScreen mode="message" contact={SERGIY} text="Не шукай її." time="14:06" />
      </HandPhone>
    </Shot>
  ) },
  // 2. Адвокат: не відповідай
  { d: 110, render: (d) => (
    <Shot dur={d} bg="office">
      <Soldier emotion="worried" x={-250} scale={0.95} />
      <Counsel x={170} scale={0.95} />
    </Shot>
  ) },
  // 3. Дзвінок — поза зоною
  { d: 100, render: (d) => (
    <Shot dur={d} bg="office">
      <HandPhone>
        <PhoneScreen mode="call" contact={SERGIY} sub="АБОНЕНТ ПОЗА ЗОНОЮ" time="14:07" />
      </HandPhone>
    </Shot>
  ) },
  // 4. Наступного ранку — архів суду
  { d: 110, render: (d) => (
    <Shot dur={d} bg="archive" push={0.07}>
      <Counsel scale={1.0} x={0} />
      <LocationCard text="НАСТУПНОГО РАНКУ · АРХІВ СУДУ" />
    </Shot>
  ) },
  // 5. Заява «позов визнаю» від 16.03
  { d: 150, render: (d) => (
    <Shot dur={d} bg="archive" push={0.08}>
      <Paper x={110} y={300} w={860} rot={-1.5} title="ЗАЯВА" rows={[
        { t: "Позов визнаю повністю.", delay: 6 },
        { t: "Прошу розглядати без моєї участі.", delay: 18 },
        { t: "Дата: 16.03", delay: 70, hi: true },
      ]} signature={{ delay: 40, label: "Підпис військовослужбовця" }} />
    </Shot>
  ) },
  // 6. ≠ реанімація
  { d: 150, render: (d) => (
    <Shot dur={d} bg="hospital" impact>
      <SplitDocs left={["ЗАЯВА", "16.03", "ПІДПИСАНО"]} right={["ШПИТАЛЬ", "16.03", "РЕАНІМАЦІЯ, БЕЗ СВІДОМОСТІ"]} />
    </Shot>
  ) },
  // 7. Копія втраченого військового квитка
  { d: 150, render: (d) => (
    <Shot dur={d} bg="archive" push={0.08}>
      <MilitaryId />
      <div style={{ position: "absolute", left: 170, top: 420, width: 740, height: 520 }}>
        <Stamp t="ВТРАЧЕНО 14.03" delay={40} color={C.orange} size={52} />
      </div>
    </Shot>
  ) },
  // 8. Військовий
  { d: 110, render: (d) => (
    <Shot dur={d} bg="archive" push={0.05} focusY="40%">
      <Soldier emotion="determined" pose="talking" scale={1.7} y={420} />
    </Shot>
  ) },
  // 9. Протокол свідка
  { d: 160, render: (d) => (
    <Shot dur={d} bg="archive" push={0.14} focusY="70%">
      <Paper x={100} y={300} w={880} rot={1} title="ПОКАЗАННЯ СВІДКА" rows={[
        { t: "Підтверджую: проживали однією сім'єю.", delay: 6 },
        { t: "Свідок: Сергій ██████", delay: 26 },
        { t: "Дата: 28.03", delay: 90, hi: true },
      ]} signature={{ delay: 46, label: "Підпис свідка" }} />
    </Shot>
  ) },
  // 10. Поворот: свідок — «загиблий» Сергій
  { d: 150, render: (d) => (
    <Shot dur={d} bg="dark" impact push={0.06}>
      <SergiyPhoto x={90} y={330} w={440} rot={-5} />
      <Pop delay={14}>
        <div style={{ position: "absolute", left: 590, top: 400, fontFamily: FONT, color: C.white, fontSize: 56, lineHeight: 1.25 }}>
          <div style={{ color: C.muted, fontSize: 30 }}>ЗАГИНУВ</div>
          <div>14.03</div>
          <div style={{ color: C.muted, fontSize: 30, marginTop: 40 }}>ПІДПИСАВ</div>
          <div style={{ color: C.red, fontSize: 84 }}>28.03</div>
        </div>
      </Pop>
    </Shot>
  ) },
  // 11. «Сергій живий»
  { d: 120, render: (d) => (
    <Shot dur={d} bg="archive" push={0.05} focusY="35%">
      <Counsel scale={1.55} y={380} x={-40} />
    </Shot>
  ) },
  // 12. Адреса «дружини»
  { d: 120, render: (d) => (
    <Shot dur={d} bg="stair" push={0.06}>
      <LocationCard text="ТОГО Ж ВЕЧОРА · ВУЛ. ЛУГОВА, 17" />
      <DoorScene openFrom={999} />
    </Shot>
  ) },
  // 13. Кліфгенгер: двері відчиняються
  { d: 160, render: (d) => (
    <Shot dur={d} bg="stair" push={0.1} focusY="35%">
      <DoorScene openFrom={18} mood="shock" />
    </Shot>
  ) },
  { d: 90, render: () => <NextPlate label="ДАЛІ · СЕРІЯ 3" title="ТИ Ж МЕРТВИЙ" /> },
];

export const EP2_CUES: Cue[] = [
  { s: 0, e: 56, t: "Цей номер мовчав пів року." },
  { s: 56, e: 120, t: "Його власник загинув. А сьогодні він написав." },
  { s: 120, e: 230, t: "Не відповідай. Зроби скріншот.", who: "АДВОКАТ" },
  { s: 230, e: 330, t: "Він набрав номер. Абонент поза зоною." },
  { s: 330, e: 440, t: "Наступного ранку адвокат відкрив матеріали судової справи." },
  { s: 440, e: 520, t: "У справі лежала його заява: «Позов визнаю»." },
  { s: 520, e: 590, t: "Його підпис. Дата — шістнадцяте березня." },
  { s: 590, e: 740, t: "Шістнадцятого березня він лежав у реанімації. Без свідомості." },
  { s: 740, e: 890, t: "До заяви додали копію його військового квитка. Того, що зник під час евакуації." },
  { s: 890, e: 1000, t: "Хтось забрав мої документи, поки я був без тями.", who: "ВІЙСЬКОВИЙ" },
  { s: 1000, e: 1080, t: "У справі був свідок. Він підтвердив, що вони жили разом." },
  { s: 1080, e: 1160, t: "Адвокат збільшив підпис." },
  { s: 1160, e: 1310, t: "Сергій. Підписав через два тижні після власної загибелі." },
  { s: 1310, e: 1430, t: "Мертві до суду не ходять. Сергій живий.", who: "АДВОКАТ" },
  { s: 1430, e: 1550, t: "У справі була адреса «дружини». Того ж вечора вони стояли під її дверима." },
  { s: 1550, e: 1610, t: "Двері відчинились." },
  { s: 1610, e: 1710, t: "Ти ж… мертвий. Сергій сказав, що ти загинув.", who: "ІРИНА" },
];

/* ================================================================== */
/* СЕРІЯ 3 · «ТИ Ж МЕРТВИЙ»                                            */
/* ================================================================== */

export const EP3_SHOTS: ShotFn[] = [
  // 1. ХУК — та сама жінка на порозі
  { d: 120, render: (d) => (
    <Shot dur={d} bg="stair" impact push={0.1} focusY="35%">
      <DoorScene startOpen mood="shock" />
    </Shot>
  ) },
  // 2. «Нам треба поговорити»
  { d: 110, render: (d) => (
    <Shot dur={d} bg="stair">
      <Soldier emotion="determined" x={-260} scale={0.95} />
      <Counsel x={170} scale={0.95} />
    </Shot>
  ) },
  // 3. Кухня: чат із Сергієм
  { d: 170, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.06}>
      <Iryna phone mood="scared" x={-290} scale={0.95} />
      <PhoneFrame x={480} y={290} w={500} rot={3}>
        <PhoneScreen mode="chat" contact="Сергій 🐺 · 12 квітня" time="20:11" lines={[
          { t: "Твій «чоловік» загинув. Документи я зроблю.", delay: 6 },
          { t: "Ти тільки скажеш у суді, що ви жили разом.", delay: 30 },
          { me: true, t: "А гроші?", delay: 60 },
          { t: "Тобі 30%. Картка буде в мене.", delay: 84 },
        ]} />
      </PhoneFrame>
    </Shot>
  ) },
  // 4. Ірина виправдовується
  { d: 110, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.05} focusY="35%">
      <Iryna mood="scared" scale={1.6} y={400} />
    </Shot>
  ) },
  // 5. SMS «Він у тебе?»
  { d: 120, render: (d) => (
    <Shot dur={d} bg="kitchen" impact push={0.08}>
      <PhoneFrame x={290} y={300} w={500} rot={-2} buzz>
        <PhoneScreen mode="message" contact="Сергій 🐺" text="Він у тебе?" time="20:14" />
      </PhoneFrame>
    </Shot>
  ) },
  // 6. Вікно: за ними стежать
  { d: 120, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.12} focusY="60%">
      <StreetWindow />
    </Shot>
  ) },
  // 7. План адвоката
  { d: 200, render: (d) => (
    <Shot dur={d} bg="kitchen">
      <Counsel x={-300} scale={0.95} />
      <Checklist items={["Скріншоти й листування", "Заява до правоохоронців", "Запит до частини: виправити статус", "Зупинити виплати", "Перегляд рішення суду"]} />
    </Shot>
  ) },
  // 8. «Є ще дещо»
  { d: 100, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.05}>
      <Iryna mood="neutral" x={-220} scale={1.05} />
      <Pop delay={30}>
        <div style={{ position: "absolute", left: 600, top: 900, width: 300, height: 380, background: "#2b3a4a", border: "6px solid #1a2430", borderRadius: 8, transform: "rotate(-8deg)", boxShadow: "0 30px 60px #000c", fontFamily: FONT, color: "#c9d3dc", fontSize: 26, padding: 20 }}>ЗАПИСНИК</div>
      </Pop>
    </Shot>
  ) },
  // 9. Записник: шість прізвищ
  { d: 180, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.07}>
      <Notebook />
    </Shot>
  ) },
  // 10. «Це мої хлопці»
  { d: 110, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.05} focusY="40%">
      <Soldier emotion="worried" pose="worried" scale={1.75} y={420} />
    </Shot>
  ) },
  // 11. Інший почерк: «Статуси підтвердив — ком. роти»
  { d: 170, render: (d) => (
    <Shot dur={d} bg="kitchen" impact push={0.1} focusY="60%">
      <Notebook zoomBottom />
    </Shot>
  ) },
  // 12. Дзвонить військова частина
  { d: 170, render: (d) => (
    <Shot dur={d} bg="kitchen" push={0.08}>
      <HandPhone buzz>
        <PhoneScreen mode="call" contact="ВІЙСЬКОВА ЧАСТИНА" time="20:31" />
      </HandPhone>
    </Shot>
  ) },
  { d: 90, render: () => <NextPlate label="СПРАВА ТРИВАЄ" title="ХТО ПІДПИСУВАВ СТАТУСИ?" note="ПРОДОВЖЕННЯ — СКОРО · ПІДПИШИСЬ" /> },
];

export const EP3_CUES: Cue[] = [
  { s: 0, e: 50, t: "Ти ж… мертвий.", who: "ІРИНА" },
  { s: 50, e: 120, t: "Пів року вона отримувала гроші за його смерть." },
  { s: 120, e: 230, t: "Нам треба поговорити. Про Сергія.", who: "АДВОКАТ" },
  { s: 230, e: 315, t: "У квітні до неї прийшов Сергій. Сказав, що побратим загинув." },
  { s: 315, e: 400, t: "Схема проста: вона — «дружина». Їй — тридцять відсотків." },
  { s: 400, e: 510, t: "Картка весь час була в нього. Я тільки підписала папери.", who: "ІРИНА" },
  { s: 510, e: 570, t: "Її телефон спалахнув." },
  { s: 570, e: 630, t: "Він у тебе?", who: "СЕРГІЙ" },
  { s: 630, e: 750, t: "Сергій знав, де вони. Просто зараз." },
  { s: 750, e: 850, t: "Адвокат діяв швидко: скріншоти, заява до правоохоронців." },
  { s: 850, e: 950, t: "Запит до частини. Стоп виплатам. Перегляд рішення суду." },
  { s: 950, e: 1050, t: "Є ще дещо. Він забув це в мене.", who: "ІРИНА" },
  { s: 1050, e: 1140, t: "Записник Сергія. Шість прізвищ. Усі з тієї ж роти." },
  { s: 1140, e: 1230, t: "Усі — «зниклі безвісти» чотирнадцятого березня." },
  { s: 1230, e: 1340, t: "Я їх знаю. Це мої хлопці.", who: "ВІЙСЬКОВИЙ" },
  { s: 1340, e: 1440, t: "А внизу — інший почерк. «Статуси підтвердив командир роти»." },
  { s: 1440, e: 1510, t: "Сергій діяв не сам." },
  { s: 1510, e: 1590, t: "І в цю мить задзвонив його телефон." },
  { s: 1590, e: 1680, t: "Військова частина." },
];

export const EP1_TOTAL = totalOf(EP1_SHOTS);
export const EP2_TOTAL = totalOf(EP2_SHOTS);
export const EP3_TOTAL = totalOf(EP3_SHOTS);

const T = "ЖИВИЙ ЗА ДОКУМЕНТАМИ МЕРТВИЙ";

export const ZMEpisode1: React.FC = () => (
  <EpisodeRunner ep={1} title={T} hook="МЕНЕ ПОХОВАЛИ|НА ПАПЕРІ" shots={EP1_SHOTS} cues={EP1_CUES} plateFrames={90} />
);
export const ZMEpisode2: React.FC = () => (
  <EpisodeRunner ep={2} title={T} hook="МЕРТВИЙ ПОБРАТИМ|НАПИСАВ МЕНІ" shots={EP2_SHOTS} cues={EP2_CUES} plateFrames={90} />
);
export const ZMEpisode3: React.FC = () => (
  <EpisodeRunner ep={3} title={T} hook="ВОНА ОТРИМУВАЛА ГРОШІ|ЗА ЙОГО СМЕРТЬ" shots={EP3_SHOTS} cues={EP3_CUES} plateFrames={90} />
);
