export default [
 {
  slug:'cleansnap-studio',
  name:'CleanSnap Studio', category:'Independent product / Image production', platform:'Browser · Windows package',
  role:'Product design & development', headline:'A clean cutout, without opening an editor.',
  description:'A background-removal workbench for turning source photos into reusable creative assets.',
  proof:{
   type:'compare', caption:'CleanSnap sample output. The cutout is placed over a checkerboard so the transparent edges stay visible.',
   source:'/assets/images/cleansnap/red-coat-before.webp', output:'/assets/images/cleansnap/red-coat-cutout.webp',
   alt:'A red coat photographed against a dark stone setting', resultAlt:'The same coat isolated on a transparent background'
  },
  problem:'A source photo can be right for the campaign and wrong for the layout. Removing the background just to reuse the subject in a thumbnail or product card shouldn’t mean opening a full editor for every file.',
  decision:'I made the isolated subject the center of the experience. The preview makes it easy to inspect the result before export, and browser processing keeps the basic cutout workflow on the device.',
  steps:[
   ['Start with the original','Open a source photo and identify the subject you want to reuse.'],
   ['Remove the background','Run the cutout and inspect areas where the subject meets the old background.'],
   ['Export the cutout','Save a transparent PNG to reuse in a new layout.']
  ],
  status:'The before-and-after uses a sample from the CleanSnap app repository. The comparison here is a saved example, not a live processing demo. The app itself is available separately.',
  cta:{label:'Open CleanSnap Studio',href:'https://bold-oppenheimer.vercel.app/'},
  next:{name:'GenSort Studio',slug:'gensort-studio'}
 },
 {
  slug:'gensort-studio',
  name:'GenSort Studio', category:'Independent product / Creative asset curation', platform:'Browser workspace',
  role:'Product design & development', headline:'Find the keeper in a hundred variations.',
  description:'A browser workbench for sorting visual batches, inspecting image details, and comparing versions before export.',
  proof:{
   type:'screenshot', image:'/assets/images/gensort-compare.webp',
   alt:'GenSort side-by-side comparison with image previews and an image-details table',
   caption:'GenSort workspace capture. Side-by-side previews show how two assets differ without flipping back and forth between files.'
  },
  problem:'Generating another version is easy. Finding the strongest version later is harder, especially when the files look alike or their names don’t tell you what changed.',
  decision:'I separated finding candidates from choosing a keeper. The library helps narrow the batch, while side-by-side review keeps the images and their available details in view together.',
  steps:[
   ['Bring in the batch','Import a set of images and narrow the library using the available filters.'],
   ['Compare candidates','Open two images side by side. Check the composition and inspect the details that came with each file.'],
   ['Export the selection','Keep the images you’ve chosen and export the organized work.']
  ],
  status:'The captures show the GenSort browser workspace. Similar-image review is a separate workspace view. The portfolio page doesn’t upload or process files.',
  supporting:{image:'/assets/images/gensort-library.webp',alt:'GenSort library with a folder sidebar, a color palette filter, and a grid of visual assets',caption:'The library view narrows the batch before comparison.'},
  cta:{label:'Open GenSort Studio',href:'/cxm_gensort/'},
  next:{name:'CleanSnap Studio',slug:'cleansnap-studio'}
 }
];
