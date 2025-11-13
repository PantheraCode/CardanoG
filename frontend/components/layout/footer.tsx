export function Footer() {
  return (
    <footer className="border-t bg-background" role="contentinfo">
      <div className="container flex h-16 items-center justify-between text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} CardanoPay. All rights reserved.</p>
        <nav className="flex items-center gap-4" aria-label="Footer navigation">
          <a href="#" className="hover:text-foreground transition-colors">
            Documentation
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Support
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Terms
          </a>
        </nav>
      </div>
    </footer>
  );
}
