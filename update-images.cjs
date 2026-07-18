const fs = require('fs');

const uniquePhotos = [
  '1451187580459-43490279c0fa',
  '1550751827-4bd374c3f58b',
  '1518770660439-4636190af475',
  '1607705703571-c5a87858ba5a',
  '1551288049-bebda4e38f71',
  '1498050108023-c5249f4df085',
  '1504639725590-34d0984388bd',
  '1526304640581-d334cdbbf45e',
  '1618005182384-a83a8bd57fbe',
  '1507238691740-14c27d7620f1',
  '1605810230434-7631ac76ec81',
  '1555066931-4365d14bab8c',
  '1542626990-14e5f41cb82f',
  '1516259762381-229d14af2fac',
  '1558655146-d09347e92766',
  '1587620962725-abab7fe55159',
  '1620325867502-221ddb5b4e24',
  '1481482223230-26246faa860c'
];

let file = fs.readFileSync('src/data/articles.ts', 'utf8');

// First, remove the existing coverImage lines to reset
file = file.replace(/,\n    coverImage: 'https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+\?w=1200&q=80'/g, '');

let counter = 0;
file = file.replace(/icon: ('.*?')/g, (match, p1) => {
  if (match.includes('|')) return match; // Skip the type definition line
  const photo = uniquePhotos[counter % uniquePhotos.length];
  counter++;
  return match + ',\n    coverImage: \'https://images.unsplash.com/photo-' + photo + '?w=1200&q=80\'';
});

fs.writeFileSync('src/data/articles.ts', file);
console.log('Updated articles.ts with exactly 18 unique images!');
