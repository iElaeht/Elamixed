export function Footer() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-text-muted sm:flex-row">
        <span>ElaMixed · Local-first con yt-dlp y ffmpeg</span>
        <span>Temporales en storage/tmp con autolimpieza</span>
      </div>
    </footer>
  );
}