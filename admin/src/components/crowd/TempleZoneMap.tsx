import './TempleZoneMap.css';

export const heatColors = {
  low: '#24be81',
  moderate: '#efb32c',
  high: '#f47729',
  critical: '#ed424d',
};

export function TempleZoneMap() {
  return (
    <img
      className="temple-photo"
      src="/about-temple-aerial.jpg"
      alt="Aerial view of Azhagan Murugan Temple"
    />
  );
}
