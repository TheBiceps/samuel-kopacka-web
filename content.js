// EDIT THIS FILE to change photos, captions, the reel and the contact form.
// Everything else (headings, paragraphs, credits) is plain text in index.html.

window.CONTENT = {

  // CONTACT FORM
  // Paste a form endpoint here (for example from formspree.io) and messages arrive by email.
  // While it is empty, the form copies the message and opens Instagram instead.
  formEndpoint: "",
  instagram: "samokopacka",

  // SHOWREEL: replace the two files, or change the paths.
  reel: { video: "video/reel.mp4", poster: "video/reel-poster.webp" },

  // SELECTED WORK, in order from top to bottom.
  // wall:   background colour. Pick it from the edge of the photo that touches the wall.
  // layout: "left", "right" (photo touches that side) or "wide" (full width, for landscape photos)
  work: [
    { src: "photos/work/red-portrait.webp", w: 2088, h: 2612, title: "Portrait in red", info: "2026", wall: "#d62f33", layout: "right",
      alt: "Woman with black hair in profile against a red wall" },
    { src: "photos/work/racecourse.webp", w: 2048, h: 2564, title: "Racecourse", info: "Bratislava, 2026", wall: "#1f8452", layout: "left",
      alt: "Jockey and racehorse at full speed, the track blurred behind them" },
    { src: "photos/work/rally.webp", w: 2048, h: 1020, title: "Rally Italia Sardegna", info: "Sardinia, 2026", wall: "#171717", layout: "wide",
      alt: "Rally car sliding out of a cloud of dust" },
    { src: "photos/work/denim.webp", w: 1631, h: 2045, title: "Denim", info: "Studio, 2026", wall: "#dcddde", layout: "right",
      alt: "Woman in a denim jacket and jeans sitting on a folding chair" },
    { src: "photos/work/boat.webp", w: 1440, h: 1800, title: "Still water", info: "2023", wall: "#6c6b70", layout: "left",
      alt: "Fisherman standing in a small boat at dusk" },
    { src: "photos/work/night-drive.webp", w: 2400, h: 3002, title: "Night drive", info: "Bratislava, 2026", wall: "#050505", layout: "right",
      alt: "Woman leaning out over a car bonnet at night" },
    { src: "photos/work/chapel.webp", w: 2088, h: 2612, title: "Chapel", info: "2026", wall: "#cfcfcf", layout: "left",
      alt: "Bare tree beside a small stone chapel" }
  ],

  // ARCHIVE: [file name, description]. The full photo is photos/archive/NAME.webp and
  // the small 4:5 version is photos/archive/thumbs/NAME.webp (400 x 500 px).
  // The sheet looks best with 72 photos (12 x 6 on desktop, 8 x 9 on a phone).
  // The archive opens on archiveStart, then zooms out to the whole sheet.
  archiveStart: "03",
  archive: [
    ["00", "Bare tree beside a small stone chapel"],
    ["33", "Smiling woman in a straw hat and checked shirt"],
    ["67", "Roman statue above a passer by"],
    ["18", "Woman in a tweed blazer on a leather sofa"],
    ["53", "Sunlit staircase with tall windows"],
    ["04", "Slice of a town seen between two dark walls"],
    ["36", "Glass of milk mid splash"],
    ["71", "Couple in yellow and white coats"],
    ["21", "Racing cars on a banked museum display"],
    ["56", "Wooden boats in the bay of Naples"],
    ["07", "Pink rocks in turquoise sea from above"],
    ["41", "Silver BMW in a brick alley"],
    ["75", "Island harbour from the air"],
    ["24", "Woman lying on a brown leather sofa"],
    ["59", "Orange door with graffiti"],
    ["10", "Jockey and racehorse at full speed"],
    ["45", "Brutalist tower block from below"],
    ["78", "Small island from the air"],
    ["28", "Futuristic hall with a racing car"],
    ["63", "Full moon in a black sky"],
    ["13", "Jaguar E-Type under dark trees"],
    ["49", "Golfer under tall pines"],
    ["83", "Pointed office tower in black and white"],
    ["32", "Man resting in a shop doorway"],
    ["66", "Camel caravan with long shadows"],
    ["17", "Man walking past a graffiti wall in Naples"],
    ["52", "Village lights in a green mountain valley"],
    ["02", "Cream Alfa Romeo in a garage"],
    ["35", "Railway bridge in black and white"],
    ["03", "Layered clouds lit by sunset"],
    ["70", "Timber house in the snow"],
    ["20", "Palm tree and street lamps against a grey sky"],
    ["55", "First star above a yellow horizon"],
    ["06", "Abstract close up of fur in black and white"],
    ["39", "Silhouette with a headlamp"],
    ["74", "Palma cathedral from the air"],
    ["23", "People walking on a dusty village road"],
    ["58", "Fisherman standing in a small boat at dusk"],
    ["09", "Woman in denim sitting on a folding chair"],
    ["44", "Runner on a wall, blurred by motion"],
    ["77", "Woman hugging a brown horse"],
    ["26", "Reptile head from above, in water"],
    ["62", "Glowing tent under the Milky Way"],
    ["12", "Green and white variegated leaf"],
    ["48", "Rock formation on a volcanic plateau"],
    ["81", "Diagonal glass and steel facade"],
    ["31", "Young macaque looking to the side"],
    ["65", "Rider on a cafe racer motorcycle"],
    ["15", "Lightning beside two illuminated towers"],
    ["51", "Lone tree in fog"],
    ["01", "Woman with black hair in profile against a red wall"],
    ["34", "Limestone island in a green sea"],
    ["68", "Colosseum in warm light"],
    ["19", "Black dog on a red blanket"],
    ["54", "Fern in dark undergrowth"],
    ["05", "Rally car throwing dust under a wind turbine"],
    ["37", "Performer facing a crowd of raised lights"],
    ["73", "Cow licking a hand"],
    ["22", "Old man on a plastic chair in deep shadow"],
    ["57", "Stone wall with graffiti in Naples"],
    ["08", "Rally car sliding out of a cloud of dust"],
    ["42", "Woman in a white dress in a doorway"],
    ["76", "Man on a boat with a cigarette"],
    ["25", "Building drawn in streaks of light"],
    ["60", "Man in a waistcoat smoking in a dim bar"],
    ["11", "Woman leaning out over a car bonnet at night"],
    ["46", "Sculpture blurred by camera movement"],
    ["79", "Bratislava skyline"],
    ["29", "Twin skyscrapers at night from below"],
    ["64", "Laughing skater with his board"],
    ["14", "Rocky Naples shore with bathers"],
    ["50", "Marathon runner on a bridge in Bratislava"]
  ]
};
