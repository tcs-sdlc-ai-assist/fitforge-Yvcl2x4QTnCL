export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-white px-4 py-4">
      <div className="mx-auto max-w-7xl text-center">
        <p className="text-xs text-neutral-500">
          FitForge is for informational purposes only. Not medical advice.
        </p>
        <p className="mt-1 text-xs text-neutral-400">
          &copy; {currentYear} FitForge. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
