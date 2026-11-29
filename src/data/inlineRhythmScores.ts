/**
 * Pedagogically placed MuseScore vector notation next to the exact source
 * paragraph that describes it, rather than at the bottom of the lesson.
 * Paragraph indices refer to MUSIC_CHAPTERS subchapter.content; the site
 * editor may replace text at those stable positions without moving artwork.
 */
export interface InlineRhythmScore {
  title: string;
  description: string;
  image: string;
}
const item=(title:string,description:string,id:string):InlineRhythmScore=>({
  title,description,image:'/notation/ritmus/'+id+'.svg'
});
export const INLINE_RHYTHM_SCORES:Record<string,Record<number,InlineRhythmScore>>={
  'ritmus-alapok':{
    3:item('Egész hangérték','Négy negyednyi érték; TÁ–Á–Á–Á.','egesz'),
    4:item('Fél hangérték','Két negyednyi érték; TÁ–Á.','fel'),
    5:item('Negyed hangérték','Egy negyednyi érték; TÁ.','negyed'),
    6:item('Nyolcad hangérték','Két nyolcad ad ki egy negyedet; TI–TI.','nyolcad'),
    7:item('Tizenhatod hangérték','Négy tizenhatod ad ki egy negyedet; RI–RI–RI–RI.','tizenhatod'),
    8:item('Szünetértékek','Az egész, fél, negyed, nyolcad és tizenhatod szünet jelei.','szunetek')
  },
  'ritmuskepsz':{
    0:item('Szinkópa','Nyolcad–negyed–nyolcad; a gyengébb helyre kerülő hangsúly.','szinkopa'),
    1:item('Éles ritmus','Nyolcad + pontozott negyed; TI–TÁM (vagy TI–TÁI).','eles'),
    2:item('Nyújtott ritmus','Pontozott negyed + nyolcad; TÁM–TI (vagy TÁI–TI).','nyujtott'),
    3:item('Triola','Három egyenlő nyolcad egy negyed időtartamában; TRI–O–LA.','triola')
  }
};
