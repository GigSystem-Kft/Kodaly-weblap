/**
 * Author-approved MuseScore notation inserted next to its relevant paragraph.
 * Keys are the stable subchapter ID and zero-based paragraph index.
 * This intentionally leaves the existing text editor's SiteText keys unchanged.
 */
export interface InlineLessonScore {
  title: string;
  description: string;
  image: string;
}
const rhythm=(id:string,title:string,description:string):InlineLessonScore=>({
  title,description,image:'/notation/ritmus/'+id+'.svg'
});
const clef=(id:string,title:string,description:string):InlineLessonScore=>({
  title,description,image:'/notation/hangok-kulcsok/'+id+'.svg'
});

export const INLINE_LESSON_SCORES:Record<string,Record<number,InlineLessonScore>>={
  'ritmus-alapok':{
    3:rhythm('egesz','Egész érték','Négy negyednyi érték – TÁ–Á–Á–Á.'),
    4:rhythm('fel','Fél érték','Két negyednyi érték – TÁ–Á.'),
    5:rhythm('negyed','Negyed érték','Egy negyednyi érték – TÁ.'),
    6:rhythm('nyolcad','Nyolcad érték','Két nyolcad ad ki egy negyedet – TI–TI.'),
    7:rhythm('tizenhatod','Tizenhatod érték','Négy tizenhatod ad ki egy negyedet – RI–RI–RI–RI.'),
    8:rhythm('szunetek','Szünetértékek','Egész, fél, negyed, nyolcad és tizenhatod szünet.')
  },
  'ritmuskepsz':{
    0:rhythm('szinkopa','Szinkópa','Nyolcad–negyed–nyolcad ritmusértékek.'),
    1:rhythm('eles','Éles ritmus','Nyolcad és pontozott negyed.'),
    2:rhythm('nyujtott','Nyújtott ritmus','Pontozott negyed és nyolcad.'),
    3:rhythm('triola','Triola','Három egyenlő érték egy negyed időtartamában.')
  },
  'abszolutm-hangok':{
    0:clef('vonalkoz','Vonalak és vonalközök','A hangjegyek elhelyezkedése a vonalrendszerben.'),
    1:clef('kulcsok','Zenei kulcsok','G-, C- és F-kulcs kottaképei.')
  },
  'kottaolvasas':{
    0:clef('vonalkoz','Vonalak és vonalközök','A vonalak és vonalközök hangjai G-kulcsban.'),
    2:clef('kulcsok','Zenei kulcsok','G-, C- és F-kulcs összehasonlítása.')
  }
};
