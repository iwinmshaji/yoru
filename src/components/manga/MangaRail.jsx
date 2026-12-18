import MangaCard from './MangaCard';

export default function MangaRail({ items }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-5 sm:px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-6">
      {items.map((manga) => (
        <div key={manga._id} className="w-[34%] max-w-40 shrink-0 snap-start md:w-auto md:max-w-none">
          <MangaCard manga={manga} />
        </div>
      ))}
    </div>
  );
}
