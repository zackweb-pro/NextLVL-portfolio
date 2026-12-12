let observer: IntersectionObserver | undefined;

// A ref also registers rows added later by the gallery filters or “View all”.
export function revealOnEntry(node: HTMLElement | null) {
  if (!node || !('IntersectionObserver' in window)) return;
  observer ??= new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const element = target as HTMLElement;
      element.dataset.arrival = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'still' : 'entered';
      observer?.unobserve(element);
    }
  }, { rootMargin: '0px 0px 0px 0px' });
  node.dataset.arrival = 'pending';
  observer.observe(node);
  return () => {
    observer?.unobserve(node);
    delete node.dataset.arrival;
  };
}
