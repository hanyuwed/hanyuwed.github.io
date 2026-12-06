export const kanaRows = [
  ['あいうえお','a i u e o'],
  ['かきくけこ','ka ki ku ke ko'],
  ['さしすせそ','sa shi su se so'],
  ['たちつてと','ta chi tsu te to'],
  ['なにぬねの','na ni nu ne no'],
  ['はひふへほ','ha hi fu he ho'],
  ['まみむめも','ma mi mu me mo'],
  ['やゆよ','ya yu yo'],
  ['らりるれろ','ra ri ru re ro'],
  ['わをん','wa wo n']
];
const symbols = kanaRows.flatMap(([letters, readings]) =>
  [...letters].map((letter, index) => ({letter, reading: readings.split(' ')[index]})));
const roman = new Map(symbols.map(({letter,reading})=>[letter,reading]));
for (const [letters, sounds] of [
  ['がぎぐげご','ga gi gu ge go'], ['ざじずぜぞ','za ji zu ze zo'], ['だぢづでど','da ji zu de do'],
  ['ばびぶべぼ','ba bi bu be bo'], ['ぱぴぷぺぽ','pa pi pu pe po'], ['ゔ','vu']
]) [...letters].forEach((letter,index)=>roman.set(letter,sounds.split(' ')[index]));
export function romaji(reading) {
  return reading.replace(/[ぁ-ゖー]+/gu, run => {
    let output = '';
    for (let i=0; i<run.length; i++) {
      const letter=run[i], next=run[i+1];
      if (letter==='っ') { output += (roman.get(next)||'').replace(/^ch/u,'t').charAt(0); continue; }
      if (letter==='ー') { output += output.match(/[aeiou]$/u)?.[0] || ''; continue; }
      const syllable=roman.get(letter)||letter;
      if (['ゃ','ゅ','ょ'].includes(next)) {
        output += syllable.replace(/i$/u,'') +
          (/^(shi|chi|ji)$/u.test(syllable)?'':'y') + ({ゃ:'a',ゅ:'u',ょ:'o'})[next];
        i++;
      } else if ('ぁぃぅぇぉ'.includes(next || ' ') && next) {
        output += syllable.replace(/[aeiou]$/u,'') + 'aiueo'['ぁぃぅぇぉ'.indexOf(next)];
        i++;
      } else output += syllable;
    }
    return output;
  });
}

export const kanaAudio = symbols.map(({letter}) => letter);
