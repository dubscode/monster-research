export default function GameLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='game font-label text-plate bg-panel min-h-dvh'>
      {children}
    </div>
  );
}
