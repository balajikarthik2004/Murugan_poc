const ILLUSTRATED_SEVAS = new Set([
  'abhishekam',
  'archana',
  'kavadi',
  'annadanam-sponsor',
  'deeparadhanai',
  'vel-pooja',
  'sani-pooja',
  'thirukalyanam',
]);

export function sevaImageFor(id: string): string {
  return ILLUSTRATED_SEVAS.has(id)
    ? `/images/pooja/${id}.webp`
    : '/assets/temple/festival-card-lamp.png';
}
