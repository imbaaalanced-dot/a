// One stroke weight for icons across the five destinations and their detail pages.
const drawings = {
  journey:'M5 22V3m0 1c5-5 9 5 15 0v10c-6 5-10-5-15 0M3 22h4',
  atlas:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  heroes:'m3 13 1-4a8 8 0 0 1 16 0l1 4-2 7-4 2v-8l3-3-6 2-6-2 3 3v8l-4-2zM12 2v7',
  armory:'m3 4 5-2q4 5 8 0l5 2-1 6-2-1-1 10-5 3-5-3L6 9l-2 1zM6 9l6 3 6-3m-6 3v6',
  options:'m10 2 4 0 .7 2.6 2 .9 2.5-1.2 2 3.5-2 1.8v4.8l2 1.8-2 3.5-2.5-1.2-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.2-2-3.5 2-1.8V9.6l-2-1.8 2-3.5L7.3 5.5l2-.9ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  back:'M20 12H4m7-7-7 7 7 7', right:'m9 5 7 7-7 7', down:'m5 9 7 7 7-7',
  waves:'M2 7q2.5 2.5 5 0t5 0 5 0 5 0M2 12q2.5 2.5 5 0t5 0 5 0 5 0M2 17q2.5 2.5 5 0t5 0 5 0 5 0',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  switch:'M3 7h17l-4-4M21 17H4l4 4',
  shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5zM12 6v11m-4-8h8',
  rush:'m3 2 4 1 13 14-3 3L3 6zm11 18 6-6m-2 4 4 4m-9-13 5-6 4-1-1 4-6 6M8 13l-4 4 3 3 4-4m-7-2 6 6m-4-2-4 4',
  endless:'M12 12C3-3-4 19 6 17c5-.5 7-10 12-10 8 0 4 18-6 5Z',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  check:'m4 12 5 5L20 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  bag:'M4 20V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v11H4ZM9 4V2h6v2m-8 9h10v7H7zm0-4h10',
  forge:'m3 2 9 2 9 8-7 7-5-6-7 9m2-18 6 6 5-4M6 7l-4 4 3 3 4-4',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
  camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  fps:'M2 19h20M5 15V9m7 6V3m7 12V6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20m-10 10q-9-10 0-20 9 10 0 20',
  save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8',
  dev:'m7 6-5 6 5 6m10-12 5 6-5 6m-3-15-4 18',
  play:'M6 4v16l14-8z'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+drawings[name]+'"/></svg>';
