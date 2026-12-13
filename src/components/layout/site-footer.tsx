export function SiteFooter({ fullName }: { fullName: string }) {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="site-container flex flex-wrap items-center justify-between gap-2 py-4 text-sm text-muted-foreground">
        <span>{fullName}</span>
        <a href="#awal-halaman" className="entry-link inline-flex min-h-11 items-center print:hidden">
          Kembali ke atas
        </a>
      </div>
    </footer>
  );
}
