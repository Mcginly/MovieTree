// Each sheet has two rows of five posters. The index is independent of disc order.
window.KinoPrints = (() => {
  const prints = [
    ['Однажды в Токио', 2003, /однажды в токио|tokyo godfathers/],
    ['Исчезновение Харухи Судзумии', 2010, /suzumiya haruhi no shou?shitsu|disappearance of haruhi|исчезновение харухи/],
    ['Тайная жизнь пингвинов', 2018, /penguin highway|тайная жизнь пингвинов|пингвиний тракт/],
    ['Семь психопатов', 2012, /(?:семь|7) психопатов|7 psi(?:h|kh)opatov|seven psychopaths/],
    ['Плохой Санта', 2003, /(?:bad santa|бад санта|плохой санта)(?! 2\b)/],
    ['Бесподобный мистер Фокс', 2009, /bespodobny[jiy]* mister foks|fantastic mr fox|бесподобный мистер фокс/],
    ['Ковбой Бибоп. Фильм', 2001, /cowboy bebop|ковбой бибоп/],
    ['Евротур', 2004, /euro ?trip|евротур/],
    ['Идентификация', 2003, /^(?:identity|идентификация)(?: 2003|$)/],
    ['Крепкий орешек', 1988, /(?:krepki[jy] oreshek|die hard|крепкий орешек)(?! [2-5]\b)/],
    ['Убийство в «Восточном экспрессе»', 1974, /murder on the orient express|убийство в восточном экспрессе/],
    ['Паприка', 2006, /paprika|паприка/],
    ['Петровы в гриппе', 2021, /петровы в гриппе|petrovy v grippe|petrov s flu/],
    ['Поцелуй навылет', 2005, /pocelyu navilet|kiss kiss bang bang|поцелуй навылет/],
    ['Принцесса Мононоке', 1997, /princess mononoke|mononoke hime|принцесса мононоке/],
    ['Кот в сапогах 2. Последнее желание', 2022, /puss in boots (?:the )?last wish|кот в сапогах (?:2|последнее желание)/],
    ['Шрек 2', 2004, /(?:shrek|шр[еэ]к) (?:2|ii)(?: |$)/],
    ['Сонная Лощина', 1999, /sonna(?:ja|ya) los(?:ch|shch)ina|sleepy hollow|сонная лощина/],
    ['Отель «Гранд Будапешт»', 2014, /grand budapest hotel|отель гранд будапешт/],
    ['Омерзительная восьмёрка', 2015, /hateful (?:eight|8)|омерзительная восьмерка/],
    ['Трасса 60', 2002, /(?:trassa|трасса|interstate) 60\b/],
    ['Бедная Саша', 1997, /бедная саша|bednaya sasha/],
    ['Братья Гримм', 2005, /братья гримм|brothers grimm/],
    ['Джентльмены', 2019, /джентльмены|the gentlemen/],
    ['Киберпанк. Бегущие по краю', 2022, /киберпанк бегущие по краю|cyberpunk edgerunners/],
    ['Остров собак', 2018, /остров собак|isle of dogs/],
    ['Подземелья и драконы. Честь среди воров', 2023, /подземелья и драконы|dungeons (?:and )?dragons/],
    ['Связь', 2013, /^(?:связь|coherence)(?: 2013|$)/],
    ['Шрек', 2001, /^(?:шр[еэ]к|shrek)(?: 2001|$)/],
    ['Гарри Поттер и философский камень',2001,/философский камень|philosopher s stone/],
    ['Гарри Поттер и Тайная комната',2002,/тайная комната|chamber of secrets/],
    ['Гарри Поттер и узник Азкабана',2004,/узник азкабана|prisoner of azkaban/],
    ['Гарри Поттер и Кубок огня',2005,/кубок огня|kubok ognya|goblet of fire/],
    ['Уоллес и Громит. Проклятие кролика-оборотня',2005,/curse of the were rabbit|проклятие кролика/],
    ['Один дома',1990,/^(?:odin doma|один дома|home alone)(?: 1990|$)/],
    ['Новогодний корпоратив',2016,/office christmas party|новогодний корпоратив/],
    ['Футурама',1999,/futurama|футурама|^\d+acv\d+/],
    ['Питер FM',2006,/питер fm|piter fm/],
    ['Вечера на хуторе близ Диканьки',1961,/вечера на хуторе/],
    ['Особенности национальной охоты в зимний период',2000,/особенности национальной охоты в зимний период/],
    ['Мышиная охота',1997,/mousehunt|мышиная охота/],
    ['Уоллес и Громит. Самая дикая месть',2024,/vengeance most fowl|самая дикая месть/],
    ['Чёрная лагуна',2006,/black lagoon|черная лагуна/]
  ];

  function match(path) {
    const parts = path.replace(/\.[^.\/]+$/, '').split('/').reverse();
    for (const part of parts) {
      const words = part.normalize('NFC').toLowerCase().replace(/ё/g, 'е')
        .replace(/\[[^\]]*\]/g, ' ').replace(/[^а-яa-z0-9]+/g, ' ').trim();
      const date = words.match(/\b(?:19|20)\d{2}\b/);
      const index = prints.findIndex(([,year,pattern]) => pattern.test(words) && (!date || +date[0] === year));
      if (index < 0) continue;
      const [title, year] = prints[index];
      const episode = year === 2022 && title.startsWith('Киберпанк') && (
        parts[0].match(/(?:s\d{1,2}e|(?:^|[ ._\[-])ep?|серия)[ ._-]*(\d{1,2})(?!\d)/i) ||
        parts[0].match(/(?:^|[ ._\[-])(\d{1,2})(?=$|[ ._\]-])/)
      );
      const suffix = episode ? ' · ' + episode[1].padStart(2, '0') : '';
      const series=title==='Футурама'||title==='Чёрная лагуна'||title.startsWith('Киберпанк')?title:null;
      const code=series&&parts[0].match(/(?:s(\d+)e|(\d+)ACV)(\d+)/i);
      return {index,series,title:title+(code?' · '+(code[1]||code[2])+'×'+code[3]:suffix),year};
    }
  }
  return {match};
})();
