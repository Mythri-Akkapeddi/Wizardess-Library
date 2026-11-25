// Coordinates are percentages of the 1536 × 1024 reference scene.
// Labels remain real text; the artwork is not used as accessible content.
export const books = [
  { label:'Education', href:'/education/', x:38.5, y:16, w:3.6, h:15.5 },
  { label:'Research', href:'/research/', x:42.1, y:15, w:3.4, h:16.5 },
  { label:'Experience', href:'/experience/', x:45.6, y:17.5, w:3.2, h:14 },
  { label:'Projects I', href:'/projects/#volume-1', x:52, y:13, w:3.2, h:18.3 },
  { label:'Projects II', href:'/projects/#volume-2', x:55.2, y:15, w:3.3, h:16.2 },
  { label:'Projects III', href:'/projects/#volume-3', x:58.6, y:15, w:3.2, h:16.2 },
  { label:'Skills', href:'/skills/', x:24.5, y:35.2, w:3.5, h:14.5 },
  { label:'Downloads', href:'/downloads/', x:28, y:34.5, w:3.3, h:15.4 },
  { label:'Awards', href:'/awards/', x:52.5, y:46, w:11, h:3.8 },
  { label:'Certifications', href:'/certifications/', x:52.5, y:42.3, w:11, h:3.7 },
  { label:'Research interests', href:'/research-interests/', x:40.3, y:52, w:3.8, h:16 },
  { label:'Currently exploring', href:'/exploring/', x:44.2, y:53.3, w:3.8, h:14.8 },
  { label:'Personal interests', href:'/interests/', x:67.6, y:52.5, w:4.9, h:15.8 },
  { label:'Contact', href:'/contact/', x:72.5, y:53.5, w:3.5, h:14.7 },
  { label:'About', href:'/about/', x:36, y:78.5, w:24, h:16 },
] as const;
