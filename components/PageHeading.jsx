export default function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#3a9660]">{eyebrow}</div>}
        <h1 className="text-[27px] font-extrabold tracking-tight text-[#203c2b] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#7b8a7f]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
